'use strict';
// Links and search text from the existing public site. Original articles and PDFs remain at their original URLs.
const oldSite = 'https://latalealice.github.io';
const oldHome = oldSite+'/academic/';
const library = [
  [
    "在桥边",
    "/files/BytheBridge.pdf"
  ],
  [
    "天鹅湖上的钟楼",
    "/files/TheBellToweronSwanLake.pdf"
  ],
  [
    "沈园庭中",
    "/files/WithinShenGarden.pdf"
  ],
  [
    "盛放的梧桐",
    "/files/WhentheWutongBlooms.pdf"
  ],
  [
    "Further Studies on the Thermal Equilibrium of Gas Molecules",
    "/files/boltzman.pdf"
  ],
  [
    "StudyThinking 卷一《数学分析讲义》刘玉琏第六版笔记",
    "/files/StudyThinking1.pdf"
  ],
  [
    "ExerciseThinking 卷一《数学分析讲义》刘玉琏第六版习题解",
    "/files/ExerciseThinking1.pdf"
  ],
  [
    "StudyThinking 卷二 《数学物理方法》顾樵第一版笔记",
    "/files/StudyThinking2.pdf"
  ],
  [
    "ExerciseThinking 卷二 《数学物理方程简明教程》课后习题解",
    "/files/ExerciseThinking2.pdf"
  ],
  [
    "StudyThinking 卷三《Linear Algebra and Learning From Data》笔记",
    "/files/StudyThinking3.pdf"
  ],
  [
    "ExerciseThinking 卷三 动手学深度学习 Pytorch 习题解",
    "/files/ExerciseThinking3.pdf"
  ]
];
const archiveIndex = [
  {
    "slug": "archive-2026-01-20",
    "title": "叙事逻辑与人类行为建模研究01",
    "date": "2026-01-20",
    "category": "原站博文",
    "tags": [
      "cool posts"
    ],
    "cover": "winter",
    "excerpt": "各自南北东流去",
    "original": "/posts/2026-01-20-blog-post-3/",
    "text": "各自南北东流去 我接下来要讲的故事非常简单，简单到除了我自己没有人会愿意把它当作一个故事看待，甚至记录下来。但这件事却如同鬼魅一般，从那天开始就一直萦绕在我的脑海中。以至于我不得不将其在公共博客中写下来，期冀有人能发现诡谲之处，解开我的疑惑。 作为见证者，在所有故事开始之前，我自然要先自我介绍一下：我的名字姑且可以叫有栖，土生土长的源西市人，名字读音我暂时无心纠正，先切入正题吧。今年年初我刚从源西学院毕业，进入本地的一家纳米材料所工作。工作内容是材料测试员，因为负责看管大型仪器，所以自己独享一个实验室。平日里与世隔绝没有人打扰，只需要在人来时帮他测试样品即可，算得上非常清闲。这篇博客正是我现在在工位上，百无聊赖开始写下的。 而这件事，则是发生在一年前的源西学院，材料系内部的某个实验室内。当时我刚升入大四，与大多数人一样，我很是清闲地度过了前三年的大学时光。平日里总窝在宿舍里，对于考勤不严的课是能翘则翘，只有考试周会去图书馆或者自习室突击应付考试。这种情况因为大四毕业设计的到来戛然而止，我不得不开始每天前往实验室，早出晚归的日子。 - 2025/1/16 这是我第一次来实验室，位于材料系实验楼的二楼C区10室。整个实验室目测长10米宽5米，面积有50平方米，从前门开门进去"
  },
  {
    "slug": "archive-2024-10-26",
    "title": "A Brief Introduction of Machine Learning",
    "date": "2024-10-26",
    "category": "原站博文",
    "tags": [
      "cool posts"
    ],
    "cover": "autumn",
    "excerpt": "Perhaps it will be wise to approach the subject cautiously",
    "original": "/posts/2024-10-26-blog-post-3/",
    "text": "Perhaps it will be wise to approach the subject cautiously A brief introduction of machine learning Application of machine learning： 1.perform seb search 2.recognize human speech/speech recognition 3.diagnose diseases from x-rays 4.build a self-driving car 5.computer vision for street view images and advertising 6.augmented reality to combating payment forwards ... What is machine learning: give computers the ability to learn without being explicitly programmed Main types of machine learning: 1.supervised learning(used most) 2.unsupervised learning Reinforcement Learning Supervised learning: learn from being given right answers Input(X)→Output(Y)→Application 1.email→spam(yes or not)→spam filtering 2.audio→text transcripts→speech recognition 3.English→Chinese→machine translation 4.ad, user info→click(yes or not)→online advertising 5.image, radar info→position of other cars→self-driving car 6.image of phone→defect(yes or not)→visual inspection ... give example of inputs X and right answers Y then take a brand new input X something it never seen before and try to produce the appropriate corresponding output Y Regression: predict a number from all of the infinitely many number of possible numbers e.g. price Y and house size X Classification: predict categories, only two possible outputs(cat or dog, benign or malignant) e.g. figure out if a tumor that is a lump is malignant meaning cancerous or dangerous Unsupervised learning: find something interesting in unlabeled data e.g. not diagnore whether the tumor is benign or malignant but place unlabeled data into different clusters 1.online news(find the same words in different titles) 2.DNA micoarray(show the degree to which different individuals do or do not have a specific gene active) 3.grouping customers(group customers into different market segments) ... formal definition: data only comes with input X, but not output Y algorithm has to find STRUCTURE in the data"
  },
  {
    "slug": "archive-2017-09-04",
    "title": "序章后的突如其来",
    "date": "2017-09-04",
    "category": "原站博文",
    "tags": [
      "追忆似水年华"
    ],
    "cover": "autumn",
    "excerpt": "我从不在意过往蝴蝶的寿命，这些短暂的美好大概率与我无关。",
    "original": "/posts/2017-09-04-blog-post-2/",
    "text": "我从不在意过往蝴蝶的寿命，这些短暂的美好大概率与我无关。 “刚升入高中就能交到美少 女朋友真是可喜可贺呢，不过脚踏两只船没问题吗？” 光从略带挖苦的话语和熟悉的声色语调来讲就能知道身后的人是谁，在学校碰见她是不可避免的事，毕竟初中三年她和我都是同班同学，而她每次考试都位列第一，最后又以综合评测全校第一的成绩被推荐到这个高中来。除去钦佩她的学习出众，有幸亲眼见过她闲暇之余创作的漫画的我，也早早拜倒在她的艺术天赋之下。不管怎么样，她始终是属于我敬佩的那种人，如果她能收敛些许对我的逼迫就更好了。 ‘先不提你那故意惹人误会的断句，首先我那个过家家式的恋爱升入高中之前就结束了，脚踏两只船根本不成立，其次我和她是同班同学。’ 我转过身看向她，这位名叫诗妍的天才，与身旁的叶秭雪不一样，她是如同自身的乌黑长发那样不可靠近的高岭之花。身高也丝毫不逊色于周围的大部分异性，加上她无可比拟的气场，比她高二公分的我却经常感受到来自她居高临下的压迫。 “咦，有栖你是不是长高了？” ‘大概是托你的福，听取你的意见多喝了牛奶。’ “你好，我叫诗妍，请问你……” 诗妍直接无视了我的回答，好奇的目光转向一旁发呆的叶秭雪， “哦~叫我叶秭雪就好，你和有栖，很早就认识了吗？” 诗妍略微一愣，不知道是不是我的错觉，她的嘴角似乎扬起不易察觉的弧度。她冷淡的脸庞缓缓转过三十度角，瞳孔涣散似得看向远方，开始煞有介事地说起， “我和他初识于一场夜雨，我被暴雨困在一处漆黑屋檐下，当时又冷又饥的我原本要放弃对生的希望。就在这时，一个厚实的外套披在我身上，外套内衬的余温和主人手心透过衣服传来的温热唤醒了我，有栖就如同童话描述王子拯救公主那样，拨开荆棘降临在我身旁，抱着我从容地走出雨夜……” ‘等一下，我记得那天只是放学下大雨你没带伞，我和你一起撑伞送你回家而已。’ “所以才说男生这点很不好！” ‘诶，哪一点？’ “哇，好浪漫，然后呢！” …… 嗯，大概也可以想得到这两个人凑在一起会是这样的光景。一个擅长胡诌，一个擅长捧哏，居然是意外中的天生绝配吗？我决定不再参与到她们的话题中去，转身离开公交车站台。最不好应付的两个人凑在一块，我还是更愿意徒步走回家。 “有栖！公交车要来了咯~” ‘我有事要绕个路回去！’ 我自认为很大声地回应了身后的两人，就是不清楚她们到底有没有听进去。纬度三十的下午海岸有点微妙，不知道到底是海风还是陆风吹在身上，姑且算是凉快。走在松软的沙子上，只有海浪着陆与沙子交流的窸窣声。是从何时起，我开始有了在海边漫步的习惯？也许我自己都不曾意识到，只是想尽力逃离嘈杂，就慢慢走到这里。 “有栖~~~”"
  },
  {
    "slug": "archive-2017-08-31",
    "title": "懊悔总是在事后",
    "date": "2017-08-31",
    "category": "原站博文",
    "tags": [
      "追忆似水年华"
    ],
    "cover": "spring",
    "excerpt": "一旦告诫自己不要去做什么，事情往往会如同预料得那样不可收拾。",
    "original": "/posts/2017-08-31-blog-post-1/",
    "text": "一旦告诫自己不要去做什么，事情往往会如同预料得那样不可收拾。 尽管夏日的炎热被人不厌其烦地吐槽，遥远的太阳也不会收敛自己的热情。 我怀着告别过去的心情，踏上已经走过无数遍的坡道。确定熟悉的身影并没有出现在下坡尽头的站台处，我不禁松了口气。话说在即将升入高中的节点被分手是不是也是一种成熟的证明？一定算是吧？以防之后总是被询问，姑且交代一下分手的理由，大概就是那个， “我们不在一个高中啊……” ‘没关系呀，周末还是可以一起出去约会。’ “抱歉，我还是不太能接受。你要努力学习哦。” 明明在升学考之前还是恩恩爱爱的一对，却在放榜后就地解散，我还以为我进入了一年一度研学的自由活动时间。简而言之，我靠着学校最后一个推荐名额进入了大学升学率百分百的高中，她则是报考失败。毕竟这里只是一个小小的海滨城市，果然大家还是期望能升学到外面的大学吗？ 我看着LINE上关于她的聊天记录，时间停留在昨晚的11点，说好昨天的明天也就是今天陪她一起来看榜，那时在期待中入睡的我一定想不到现在自己的表情。想发个消息问问她其他高中的录取结果如何，却始终按不下发送键。 总之，在我们经常约定的地点，一个低缓如我心境的坡道处，我们什么也没有说，什么也没有做，走向不同的方向。 说回现在，虽然暑期的日子浑浑噩噩度过了，但是自信经历升学和分手后的我的心境，已经从稚嫩的初中生转变为高中生了，是不是该像大家那样开始考虑大学的事了。 我坐在公交车上靠窗的后排位置上胡思乱想，一位身穿和我相同学校制服的鲍勃短发女生在我旁边位置坐下。我才不会刻意去描绘别人身上的气味，来猜测她昨晚今早用了什么洗发水，实在是有点失礼。不过她似乎并不明白我一直看着窗外以此拒人千里之外的动作， “同学你好，我们是同一个高中呢！我是今年刚入学的新生，叫我秭雪就行~ 顺便说一下我是D班。” 我大概明白为什么提交申请书时需要体检的身高体重了，制服伴随录取通知一起来我倒是第一次见，附加条款‘报到当日着制服’是为这种自来熟的家伙量身定制的吧。不过制服穿在她身上确实很合身就是了，还有我并不讨厌这样的洗发水和洗衣液味就是啦。和她如同宝石般闪耀的眼眸对视几秒后，我叹了口气放下戒备般挤出笑容，至少和新同学有礼貌地相处吧，我只是这样想， ‘你好，我叫有栖，也是D班的新生。’ 看到对方一脸茫然的样子，我明白又到了给别人解释自己名字的时候了，所以我才不愿意和陌生人搭话。向别人介绍自己总是麻烦的，万一被认为是自我意识过剩就不太好了。 ‘有是有无的有，栖是栖息的栖，有栖息之地，大概我被取名时大人就是这么祝福的吧。’ 再看到对方一脸喜笑的样子，我开始思考是不是自己得意忘形说太多话了，以至于陌生人也会觉得对面这人在搞笑吧。不过对方只是学我一样： “秭……嗯~就是很多很多的意思，雪就是雪花的雪啦！” ‘别学我说话好不好。’ “好的，确实有点不礼貌” 她突然在话语结尾拉低语调，我姑且看得出来那是打量的目光。 “我们加个LINE好友吧，以后就是同班同学了。” 虽然并不礼貌，但不巧有看到她给我的备注是‘alice’，我没搞清楚这家伙是天然呆还是故意来嘲弄我，公交车就已经在学校站牌前停下。就这样，原本想孑然一身度过高中生活的想法在第一天就破灭了。 ‘今天下午有开学考哦’ “诶？”"
  },
  {
    "slug": "archive-2017-06-30",
    "title": "写在前面的话",
    "date": "2017-06-30",
    "category": "原站博文",
    "tags": [
      "追忆似水年华"
    ],
    "cover": "summer",
    "excerpt": "我眼中的我不是我。他人眼中的我不是我。我眼中的他人是我。",
    "original": "/posts/2017-06-30-blog-post-0/",
    "text": "我眼中的我不是我。他人眼中的我不是我。我眼中的他人是我。 随着身体年龄的增长，像落叶坠落那样，我不可避免地获得了无聊且爱追忆过往的心。 和中学的同学朋友还在保持联系总会或多或少想起说起那时彼此的趣事，而无论我怎么追忆，印象中的她总是故意背对着我，是因为大家的起哄而害羞吗，其实我更愿意相信那是大家纯粹的祝福与羡慕。 所以她越是呆呆地坐在那不理我，我越是厚脸皮地靠近她，直到二人的眼睛紧闭，直到二人的呼吸同步。 “人老了……”我愣住了。临近除夕的夜里，我还坐在床上刷着手机讯息等待困意的到来，前面一家邻居的长辈却老了。我无言，面对祖父小声的询问，我只点了点头，穿好衣服下了床。绕过一个白天宽阔此时窄小的巷子，我来到灵柩前，一些不认识的长辈早已坐在灵柩周围，有放声大哭、有沉默不语，还有安慰哭者……祖母已经先来了，她见我来到，在白色的孝布上系了一条红绳寄给我。“磕个头吧……”自从我进入高中，开学一年比一年早，休业一年比一年晚，已经很少有机会回到乡下与长辈一起去寺庙、公墓祭拜。对于磕头这件事也陌生了许多，在灵柩前为一个昨天还活生生的人磕头，对我来说不免有些紧张。我数着一二三，尽力把这几个头磕得标准，一来我再也见不到这位长辈，二来我很悲伤。我径直走出大门，站在祖父身边，环视这四周漆黑无尽的悲切，表现得倒为平静。祖父看了看我，没说什么。我看了看祖父，没说什么。我以为这样的无疾而终对这位长辈来说是一种解脱，她牵挂的孙子孙女已长大成人，人生的苦到此也该尽了。“回家吧，这里冷。”我点了点头，我已经尽责了，实无再悲恸的必要。只是那时回到家中躺会床上的我，没有料想到此时回忆过去的我会如此悲伤。印象中她在夏天总是摇着一把蒲扇，冬天不怎么有印象，唯一留下的居然是这样一个漆黑的夜晚。些许悲伤扰乱我的思绪，像在洪流中奔腾。在这无尽的悲伤中，夹杂着更多新的悲伤，而我所看见的悲伤并不是全部的悲伤。多出来的一把蒲扇终究有它的用处，这无尽悲伤中的怀念却是不为人知。如今竟要清明了，记忆里并没有在这节日里扫墓的经历。或许是因为距离遥远，抑或是大多忘却了。人在面对青冢时在想什么？我总不免回忆过往，认识的人便回忆与其交集，大多感伤；不认识的只能想象其所行所想，大抵如此。我还能说些什么呢，人已经离开，永远地停歇了。夏天开始回到乡下时，她会与我问回家时间，离开时并不问归期只是说‘要走了？’，冬天才到不久，她也不停留太久。从发生在面前的生离死别中感受到的东西颇多，其中哲理我也不愿去思虑了。也许人就是这样一天天忘记和被忘记，不是每个人都详尽地知道和被知道人的一生。我也只是在此写点感想，纪念离去将被遗忘的人。"
  }
];
for(const p of archiveIndex){
 p.original=oldSite+p.original;
 p.links=archiveIndex.filter(o=>p!==o&&o.tags.some(tag=>p.tags.includes(tag))).map(o=>o.slug);
 p.stage='tree';
}
window.BLOG_POSTS=[...window.BLOG_POSTS,...archiveIndex].sort((a,b)=>b.date.localeCompare(a.date));
