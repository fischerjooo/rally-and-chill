"""Assemble tested GitHub artifacts. Never execute a pull request's code here."""
import html
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import tempfile
import zipfile

SITE = Path('_site')
WORKFLOW = '.github/workflows/ci.yml'
MAX_ZIP = 32 * 1024**2
MAX_APP = 40 * 1024**2
MAX_MUSIC = 48 * 1024**2
MAX_SITE = 600 * 1024**2


def api(endpoint):
    repo = os.environ['GITHUB_REPOSITORY']
    return subprocess.check_output(['gh', 'api', 'repos/' + repo + '/' + endpoint])


def data(endpoint):
    return json.loads(api(endpoint))


def runs(query, trigger, repo):
    items = data('actions/workflows/ci.yml/runs?status=success&per_page=100&' + query)['workflow_runs']
    # workflow_run can reach us before the list endpoint reflects the run.
    by_id = {r['id']: r for r in items}
    if trigger and trigger.get('path', '').split('@')[0] == WORKFLOW:
        by_id[trigger['id']] = trigger
    return sorted((r for r in by_id.values() if
                   r.get('conclusion') == 'success' and
                   r.get('path', '').split('@')[0] == WORKFLOW and
                   (r.get('head_repository') or {}).get('full_name') == repo),
                  key=lambda r: r['run_number'], reverse=True)


def extract(raw, output, run, number=None):
    if len(raw) > MAX_ZIP + MAX_MUSIC:
        raise ValueError('Oversized archive')
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        members = archive.infolist()
        size = sum(m.file_size for m in members)
        if size > MAX_APP + MAX_MUSIC or len(members) > 250:
            raise ValueError('Oversized uncompressed site')
        paths = set()
        # Preserve both original limits for the application and gallery.
        # Only on-demand songs under music/ get a separate allowance.
        audio = packed_audio = 0
        for item in members:
            name = PurePosixPath(item.filename)
            if (not name.parts or name.is_absolute() or name.parts[0].lower() == 'beta'
                    or any(not re.fullmatch(r'[A-Za-z0-9_][A-Za-z0-9._-]*', p) for p in name.parts)
                    or name in paths or stat.S_ISLNK(item.external_attr >> 16)):
                raise ValueError('Invalid artifact path')
            paths.add(name)
            if re.fullmatch(r'music/[a-z0-9]+(?:-[a-z0-9]+)*\.mp3', item.filename):
                audio += item.file_size
                packed_audio += item.compress_size
        if audio > MAX_MUSIC or size - audio > MAX_APP or len(raw) - packed_audio > MAX_ZIP:
            raise ValueError('Application or music exceeds size budget')
        required = {'index.html','version.json','manifest.webmanifest','sw.js','screenshots/index.html'}
        if not required.issubset({str(p) for p in paths}):
            raise ValueError('Incomplete release')
        info = json.loads(archive.read('version.json'))
        sha = run['head_sha']
        if (info.get('head') != sha or info.get('pr') != number or
                info.get('channel') != ('beta' if number else 'main') or
                not re.fullmatch(r'[0-9a-f]{40}', info.get('revision','')) or
                (number is None and info['revision'] != sha)):
            raise ValueError('Metadata does not match the successful run')
        suffix = '-beta.'+str(number)+'.'+info['revision'][:7] if number else ''
        if not re.fullmatch(r'v\d+\.\d+\.\d+'+re.escape(suffix),info.get('version','')):
            raise ValueError('Unexpected version')
        for member in members:
            if member.is_dir():
                continue
            target = output / member.filename
            target.parent.mkdir(parents=True,exist_ok=True)
            with target.open('xb') as f:
                f.write(archive.read(member))
    return size, info


def download(run, output, number=None):
    artifacts = data('actions/runs/'+str(int(run['id']))+'/artifacts')['artifacts']
    selected = next((a for a in artifacts if a['name']=='tested-site' and not a['expired']),None)
    if selected is None:
        return None
    if selected['size_in_bytes'] > MAX_ZIP + MAX_MUSIC:
        raise ValueError('Archive outside budget')
    raw = api('actions/artifacts/'+str(int(selected['id']))+'/zip')
    return extract(raw,output,run,number)


def previews(repo, trigger):
    page = 1
    while True:
        pulls = data(f'pulls?state=open&base=main&per_page=100&page={page}')
        for pr in pulls:
            head = pr['head']
            if (head.get('repo') or {}).get('full_name') != repo:
                continue
            number = int(pr['number'])
            for run in runs('event=pull_request&head_sha='+head['sha'],trigger,repo):
                if (run['event']=='pull_request' and run['head_sha']==head['sha'] and
                        run['head_branch']==head['ref'] and
                        (not run.get('pull_requests') or any(
                            p['number']==number for p in run['pull_requests']))):
                    yield number,run
                    break
        if len(pulls)<100:
            return
        page += 1


def write_index(beta, stable, versions):
    cards = []
    for number, info in versions:
        url = f'pr-{number}/'
        cards.append(f'<article><a href="{url}"><strong>Play PR #{number} ↗</strong></a>'
                     f'<small>{html.escape(info["version"])}</small>'
                     f'<a href="{url}screenshots/">Screenshots</a></article>')
    empty = '<p>No tested previews are open. Play the stable release below.</p>'
    template = Path(__file__).with_name('beta.html').read_text(encoding='utf8')
    beta.mkdir(exist_ok=True)
    (beta/'index.html').write_text(template.replace('<!--previews-->', ''.join(cards) or empty)
                                  .replace('STABLE_RELEASE',html.escape(stable['version'])),encoding='utf8')


def assemble():
    repo = os.environ['GITHUB_REPOSITORY']
    trigger = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text()).get('workflow_run')
    stable = next((r for r in runs('branch=main',trigger,repo)
                   if r['head_branch']=='main' and r['event'] in ('push','workflow_dispatch')),None)
    if not stable:
        raise RuntimeError('No validated main yet. Run Validate on main first.')
    with tempfile.TemporaryDirectory(dir='.') as tmp:
        root = Path(tmp)/'release'
        main = download(stable,root)
        if not main:
            raise RuntimeError('Re-run Validate on main to refresh the expired build')
        size, info = main
        beta = root/'beta'
        versions = []
        for number,run in previews(repo,trigger):
            # A bad preview must never block the stable release. Stage
            # separately so no partially extracted files reach the site.
            staging = Path(tmp)/f'pr-{number}'
            try:
                entry = download(run,staging,number)
            except (ValueError, KeyError, TypeError, zipfile.BadZipFile, OSError):
                print('Excluding malformed or outdated preview',number)
                continue
            if not entry:
                continue
            size += entry[0]
            if size > MAX_SITE:
                raise ValueError('Pages site exceeds size budget')
            beta.mkdir(exist_ok=True)
            staging.rename(beta/staging.name)
            versions.append((number,entry[1]))
        write_index(beta,info,versions)
        root.rename(SITE)
        print('Published files staged for',info['version'],'with',len(versions),'previews')


if __name__ == '__main__':
    assemble()
