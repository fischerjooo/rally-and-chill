"""Exercise the actual Pages assembler with local GitHub responses and zip files."""
import io
import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import assemble as pages  # noqa: E402

REPO = 'test-owner/rally-and-chill'
MAIN = '1'*40
HEAD = '2'*40
MERGE = '3'*40


class Release(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(os.chdir,Path.cwd())
        os.chdir(tmp.name)
        env = patch.dict(os.environ,GITHUB_REPOSITORY=REPO,GITHUB_EVENT_PATH='event.json')
        env.start()
        self.addCleanup(env.stop)
        self.main = dict(id=1,event='push',conclusion='success',head_sha=MAIN,head_branch='main',
                         path=pages.WORKFLOW,head_repository={'full_name':REPO},run_number=1)
        self.preview = dict(self.main,id=2,event='pull_request',head_sha=HEAD,head_branch='handling',
                            pull_requests=[{'number':7}],run_number=2)
        self.runs = [self.main,self.preview]
        self.pull = dict(number=7,head=dict(sha=HEAD,ref='handling',repo={'full_name':REPO}))
        self.pulls = [self.pull]
        self.expired = set()
        self.path = 'extra.js'
        self.payload = b'example'
        self.pr = 7

    def request(self,endpoint):
        if endpoint.startswith('actions/workflows/ci.yml/runs?'):
            return json.dumps({'workflow_runs':self.runs}).encode()
        if endpoint.startswith('pulls?'):
            return json.dumps(self.pulls).encode()
        if endpoint.endswith('/artifacts'):
            n = int(endpoint.split('/')[2])
            return json.dumps({'artifacts':[dict(name='tested-site',id=n,expired=n in self.expired,
                                                size_in_bytes=512)]}).encode()
        self.assertRegex(endpoint,r'^actions/artifacts/[12]/zip$')
        preview = endpoint.split('/')[2]=='2'
        manifest = (dict(version='v1.3.1-beta.7.3333333',channel='beta',pr=self.pr,head=HEAD,revision=MERGE)
                    if preview else dict(version='v1.3.0',channel='main',pr=None,head=MAIN,revision=MAIN))
        data = io.BytesIO()
        with zipfile.ZipFile(data,'w') as archive:
            for file in ('index.html','manifest.webmanifest','sw.js','screenshots/index.html'):
                archive.writestr(file,manifest['channel'])
            archive.writestr('version.json',json.dumps(manifest))
            if preview:
                archive.writestr(self.path,self.payload)
        return data.getvalue()

    def publish(self,event=None):
        Path('event.json').write_text(json.dumps({'workflow_run':event}))
        with patch.object(pages,'api',side_effect=self.request):
            pages.assemble()
        self.assertEqual(Path('_site/index.html').read_text(),'main')
        index = Path('_site/beta/index.html').read_text()
        self.assertIn('Play v1.3.0',index)
        return index

    def no_beta(self):
        self.assertNotIn('pr-7/',self.publish())
        self.assertFalse(Path('_site/beta/pr-7').exists())

    def test_release_soundtrack_fits_pages(self):
        music = Path(__file__).resolve().parents[1] / 'dist' / 'music'
        tracks = list(music.glob('*.mp3'))
        self.assertTrue(tracks)
        self.assertLessEqual(sum(track.stat().st_size for track in tracks), pages.MAX_MUSIC)

    def test_isolation_and_versioned_links(self):
        index = self.publish(self.preview)
        self.assertIn('pr-7/',index)
        self.assertIn('v1.3.1-beta.7.3333333',index)
        self.assertEqual(Path('_site/beta/pr-7/index.html').read_text(),'beta')

    def test_empty_pr_hint_still_requires_exact_verified_head(self):
        self.preview['pull_requests'] = []
        self.assertIn('pr-7/',self.publish())

    def test_merge_reference_from_another_pr(self):
        self.pr = 32
        self.no_beta()

    def test_trigger_before_workflow_list_refresh(self):
        self.runs = []
        self.pulls = []
        self.assertNotIn('pr-7/',self.publish(self.main))

    def test_closed(self):
        self.pulls = []
        self.no_beta()

    def test_fork(self):
        self.pull['head']['repo'] = {'full_name':'outside/fork'}
        self.no_beta()

    def test_untrusted_run(self):
        self.preview['head_repository'] = {'full_name':'outside/fork'}
        self.no_beta()

    def test_superseded_build(self):
        self.pull['head']['sha'] = '5'*40
        self.no_beta()

    def test_expired_beta(self):
        self.expired.add(2)
        self.no_beta()

    def test_expired_main_blocks_deployment(self):
        self.expired.add(1)
        with self.assertRaises(RuntimeError):
            self.publish()
        self.assertFalse(Path('_site').exists())

    def test_failed_checks(self):
        self.preview['conclusion'] = 'failure'
        self.no_beta()

    def test_nested_preview_rejected(self):
        self.path = 'beta/index.html'
        self.no_beta()

    def test_paths_stay_in_artifact(self):
        self.path = '../outside'
        self.no_beta()
        self.assertFalse(Path('outside').exists())

    @patch.multiple(pages, MAX_ZIP=2048, MAX_APP=1024, MAX_MUSIC=8192)
    def test_on_demand_music_has_a_separate_budget(self):
        self.path = 'music/velocity-drift.mp3'
        self.payload = b'a' * 8192
        self.assertIn('pr-7/', self.publish())
        self.assertEqual((Path('_site/beta/pr-7') / self.path).read_bytes(), self.payload)

    @patch.multiple(pages, MAX_ZIP=2048, MAX_APP=1024, MAX_MUSIC=8192)
    def test_too_much_music_excludes_only_its_preview(self):
        self.path = 'music/velocity-drift.mp3'
        self.payload = b'a' * 8193
        self.no_beta()

    @patch.multiple(pages, MAX_ZIP=2048, MAX_APP=1024, MAX_MUSIC=8192)
    def test_unrelated_files_cannot_borrow_the_music_allowance(self):
        self.path = 'screenshots/velocity-drift.mp3'
        self.payload = b'a' * 4096
        self.no_beta()

    @patch.multiple(pages, MAX_ZIP=2048, MAX_APP=8192, MAX_MUSIC=8192)
    def test_app_archive_limit_still_applies(self):
        self.payload = b'a' * 4096
        self.no_beta()


if __name__ == '__main__':
    unittest.main()
