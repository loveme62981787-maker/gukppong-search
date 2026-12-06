import unittest
import channel_exclusions as c


class ChannelExclusionsTests(unittest.TestCase):
    def test_all_sources_and_future_ids(self):
        config = {'channels': [{'id': 'channel1', 'handle': '@blocked', 'names': ['Blocked Name']}], 'video_ids': ['known']}
        sources = ['window.VIDEOS=[{"id":"new","channel_id":"channel1"},{"id":"keep","channel":"Other","title":"Blocked Name"}];',
                   'window.ALERTS=[{"id":"new"},{"id":"known"}];',
                   'window.HOT_SHORTS={"channels":[{"id":"channel1"}],"videos":[{"id":"future","channel_id":"channel1"}]};',
                   'window.VIDEO_LICENSES={"items":{"known":{"license":"cc"},"keep":{"license":"cc"}}};']
        ids = c.blocked_ids(sources, config)
        self.assertEqual(ids, {'known', 'new', 'future', 'channel1'})
        values = [list(c.assignments(c.filter_text(s, config, ids)))[0][2] for s in sources]
        self.assertEqual([r['id'] for r in values[0]], ['keep'])
        self.assertEqual(values[1], [])
        self.assertEqual(values[2], {'channels': [], 'videos': []})
        self.assertEqual(set(values[3]['items']), {'keep'})

    def test_exact_alias_and_nondata_unchanged(self):
        config = {'channels': [{'id': 'c', 'handle': '@blocked', 'names': ['Blocked Name']}]}
        self.assertTrue(c.matched({'channel': 'BLOCKED NAME'}, config))
        self.assertTrue(c.matched({'channel_url': 'https://www.youtube.com/@blocked'}, config))
        self.assertFalse(c.matched({'channel': 'Blocked Name Fan'}, config))
        text = 'window.fn=()=>42;\nwindow.OTHER=[{"id":"safe"}];'
        self.assertEqual(c.filter_text(text, config, set()), text)


class BlacklistedCreatorsTests(unittest.TestCase):
    """사용자 블랙리스트(Danny & Diggy, Nicole and James in Japan)가 실제 설정으로 모두 걸러지는지 본다."""

    def setUp(self):
        import json
        import os
        base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        with open(os.path.join(base, 'channel_exclusions.json'), encoding='utf-8') as f:
            self.config = json.load(f)

    def test_nicole_blocked_by_id_name_and_handle(self):
        ids = {'UC_fXEzS3aZ4Xy1aL--tWO0A', 'UC_qVkDhyZipFkS9nUS-b5-Q'}
        self.assertTrue(ids <= {c['id'] for c in self.config['channels']})
        self.assertTrue(c.matched({'channel_id': 'UC_qVkDhyZipFkS9nUS-b5-Q'}, self.config))
        self.assertTrue(c.matched({'channel': 'Nicole and James in Japan'}, self.config))
        self.assertTrue(c.matched({'channel_url': 'https://www.youtube.com/@nandjinjapan'}, self.config))

    def test_future_nicole_video_removed_everywhere(self):
        sources = ['window.VIDEOS=[{"id":"future1","channel_id":"UC_qVkDhyZipFkS9nUS-b5-Q"},{"id":"keep","channel":"Other"}];',
                   'window.ALERTS=[{"id":"future1"},{"id":"kT-s_yz7KZo"}];']
        ids = c.blocked_ids(sources, self.config)
        values = [list(c.assignments(c.filter_text(s, self.config, ids)))[0][2] for s in sources]
        self.assertEqual([r['id'] for r in values[0]], ['keep'])
        self.assertEqual(values[1], [])
