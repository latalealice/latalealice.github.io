// 公开配置只放可公开的信息。这里不需要密钥。
window.ALICE = {
  author: 'ALICE',
  github: 'latalealice',
  // 留空时只在本浏览器统计。上线后可填自己的 GoatCounter 站点代号。
  statistics: '',
  illustrations: [],
  giscus: {repo:'latalealice/latalealice.github.io', repoId:'R_kgDOLp25uA', category:'Announcements', categoryId:'DIC_kwDOLp25uM4DOrll'},
  tracks: [
    {name:"Reflets sur l’eau", description:"钢琴与大提琴", en:"Piano & cello", src:'alice-classic/assets/reflets.mp3'},
    {name:"En terrasse", description:"午后爵士", en:"Acoustic jazz", src:'alice-classic/assets/terrasse.mp3'}
  ],
  // 接入用户提供的模型时，在页面加载前定义 window.mountCompanion(element, model) 并填入模型文件的相对路径。
  model: '',
  // 每位邻居填写 {name: '昵称', url: 'https://…', note: '一句介绍'}
  friends: [],
  // 影集也可添加 {src: 'alice-classic/assets/my-photo.jpg', title:'图名', en:'Title'}
  album: [],
  // 碎片还可在写作区将文章的 category 写为“碎片”。
  fragments: []
}
