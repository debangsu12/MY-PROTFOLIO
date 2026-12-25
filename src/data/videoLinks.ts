export interface VideoEntry {
  id: string;
  title: string;
  platform: 'YouTube' | 'YouTube Short' | 'Instagram Reel';
  url: string;
  youtubeId?: string;
  instagramCode?: string;
}

export const VIDEO_COLLECTION: VideoEntry[] = [
  {
    id: 'yt-featured',
    title: 'Featured Video Edit',
    platform: 'YouTube',
    url: 'https://youtu.be/805-kFfgz_c',
    youtubeId: '805-kFfgz_c',
  },
  {
    id: 'yt-live-01',
    title: 'YouTube Live Stream',
    platform: 'YouTube',
    url: 'https://www.youtube.com/live/sL0A6Aw29SY',
    youtubeId: 'sL0A6Aw29SY',
  },
  {
    id: 'yt-short-01',
    title: 'YouTube Short 01',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/2sTok2FrEhs',
    youtubeId: '2sTok2FrEhs',
  },
  {
    id: 'yt-short-02',
    title: 'YouTube Short 02',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/A0AVxDmugxg',
    youtubeId: 'A0AVxDmugxg',
  },
  {
    id: 'yt-short-03',
    title: 'YouTube Short 03',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/gB_whR9OQOk',
    youtubeId: 'gB_whR9OQOk',
  },
  {
    id: 'yt-short-04',
    title: 'YouTube Short 04',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/dJaDupwQ5zY',
    youtubeId: 'dJaDupwQ5zY',
  },
  {
    id: 'yt-short-05',
    title: 'YouTube Short 05',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/dBxxlHAYkbg',
    youtubeId: 'dBxxlHAYkbg',
  },
  {
    id: 'yt-short-06',
    title: 'YouTube Short 06',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/fkfdPkoubtw',
    youtubeId: 'fkfdPkoubtw',
  },
  {
    id: 'yt-short-07',
    title: 'YouTube Short 07',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/S8jA8Dlb9tU',
    youtubeId: 'S8jA8Dlb9tU',
  },
  {
    id: 'yt-short-08',
    title: 'YouTube Short 08',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/fehXqfYKkIo',
    youtubeId: 'fehXqfYKkIo',
  },
  {
    id: 'yt-short-09',
    title: 'YouTube Short 09',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/L89cCh3tACQ',
    youtubeId: 'L89cCh3tACQ',
  },
  {
    id: 'yt-short-10',
    title: 'YouTube Short 10',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/akGls07iuaA',
    youtubeId: 'akGls07iuaA',
  },
  {
    id: 'yt-short-11',
    title: 'YouTube Short 11',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/52r6ySMKP2o',
    youtubeId: '52r6ySMKP2o',
  },
  {
    id: 'yt-short-12',
    title: 'YouTube Short 12',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/qc2lQaVaJW0',
    youtubeId: 'qc2lQaVaJW0',
  },
  {
    id: 'yt-short-13',
    title: 'YouTube Short 13',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/80SSry14sE0',
    youtubeId: '80SSry14sE0',
  },
  {
    id: 'yt-short-14',
    title: 'YouTube Short 14',
    platform: 'YouTube Short',
    url: 'https://youtube.com/shorts/gyB6Gb4GmFw',
    youtubeId: 'gyB6Gb4GmFw',
  },
  {
    id: 'ig-reel-01',
    title: 'Instagram Reel 01',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVs3OL_k4y7/',
    instagramCode: 'DVs3OL_k4y7',
  },
  {
    id: 'ig-reel-02',
    title: 'Instagram Reel 02',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVs2K9BDNCy/',
    instagramCode: 'DVs2K9BDNCy',
  },
  {
    id: 'ig-reel-03',
    title: 'Instagram Reel 03',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVuyx6ajA0A/',
    instagramCode: 'DVuyx6ajA0A',
  },
  {
    id: 'ig-reel-04',
    title: 'Instagram Reel 04',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DVxXBGSjDW0/',
    instagramCode: 'DVxXBGSjDW0',
  },
  {
    id: 'ig-reel-05',
    title: 'Instagram Reel 05',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXEJxQHzifi/',
    instagramCode: 'DXEJxQHzifi',
  },
  {
    id: 'ig-reel-06',
    title: 'Instagram Reel 06',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXICUcrtQ_f/',
    instagramCode: 'DXICUcrtQ_f',
  },
  {
    id: 'ig-reel-07',
    title: 'Instagram Reel 07',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXa6PVCzTeC/',
    instagramCode: 'DXa6PVCzTeC',
  },
  {
    id: 'ig-reel-08',
    title: 'Instagram Reel 08',
    platform: 'Instagram Reel',
    url: 'https://www.instagram.com/reel/DXdfmTtNCpP/',
    instagramCode: 'DXdfmTtNCpP',
  },
];

export const YOUTUBE_STRATEGY_VIDEOS: VideoEntry[] = [
  {
    id: 'yt-strat-01',
    title: 'YouTube Strategy 01',
    platform: 'YouTube',
    url: 'https://youtu.be/XJzsr8Rsn-A',
    youtubeId: 'XJzsr8Rsn-A',
  },
  {
    id: 'yt-strat-02',
    title: 'YouTube Strategy 02',
    platform: 'YouTube',
    url: 'https://youtu.be/nlobtD8TGRk',
    youtubeId: 'nlobtD8TGRk',
  },
  {
    id: 'yt-strat-03',
    title: 'YouTube Strategy 03',
    platform: 'YouTube',
    url: 'https://youtu.be/BKy28bOZMcI',
    youtubeId: 'BKy28bOZMcI',
  },
];

export const ALL_VIDEO_LINKS: VideoEntry[] = [
  ...VIDEO_COLLECTION,
  ...YOUTUBE_STRATEGY_VIDEOS,
];
