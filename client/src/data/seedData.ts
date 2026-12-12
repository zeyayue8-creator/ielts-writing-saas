// Auto-generated from legacy ielts-writing-quest seed_data.js + extra_levels.js
// Do not edit prototype files directly; re-run `npm run import:seed` if prototype seeds update.

export interface LevelItem {
  id: string;
  task: 'Task 1' | 'Task 2';
  source: string;
  title: string;
  topic: string;
  type: string;
  wordTarget: number;
  timeLimitMin: number;
  prompt: string;
  promptZh: string;
  keyData?: string;
  logicChain: string[];
  targetCollocations: string[];
  suggestedExamples: string[];
  modelEssay: string;
}

export interface CollocationItem {
  id: string;
  phrase: string;
  zh: string;
  avoid?: string;
  category: string;
  mastery: number;
  usedCount: number;
}

export interface LogicChainItem {
  id: string;
  type: string;
  title: string;
  steps: string[];
}

export interface ExampleItem {
  id: string;
  topic: string;
  title: string;
  content: string;
  usedIn: string[];
}

export interface SpellingRule {
  correct: string;
  typos: string[];
  note: string;
}

export interface VocabItem {
  id: string;
  word: string;
  phonetic?: string;
  pos?: string;
  meaning: string;
  example?: string;
  topic?: string;
  mastery: number;
}

export interface SeedData {
  examDate: string;
  targetBand: number;
  task2Topics: string[];
  task1Topics: string[];
  levels: LevelItem[];
  collocations: CollocationItem[];
  logicChains: LogicChainItem[];
  examples: ExampleItem[];
  spellingBlacklist: SpellingRule[];
  vocab: VocabItem[];
}

export const SEED_DATA: SeedData = {
  "examDate": "2026-12-18",
  "targetBand": 6.5,
  "task2Topics": [
    "环境与交通",
    "科技与未来",
    "教育与成长",
    "职场与职业",
    "社会与城市",
    "健康与生活",
    "政府与法律",
    "文化与传媒"
  ],
  "task1Topics": [
    "动态图",
    "静态图",
    "流程图",
    "地图",
    "多线/趋势预测"
  ],
  "levels": [
    {
      "id": "t2-env-1",
      "task": "Task 2",
      "source": "剑雅专项 · 环境基础",
      "title": "传统 vs 现代生活方式环保",
      "topic": "环境与交通",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people believe that traditional lifestyles are more environmentally friendly than modern lifestyles. To what extent do you agree or disagree?",
      "promptZh": "有人认为传统生活方式比现代生活方式更环保。你在多大程度上同意或不同意这一观点？",
      "keyData": "",
      "logicChain": [
        "Intro：回应生活水平提升下的环保争议 → 明确立场（不同意：清洁能源与现代交通让现代生活更可持续）",
        "Body 1（能源端）：过去烧柴烧煤产烟尘污染 → 现代发展太阳能/风能发电 → 保持舒适生活同时大幅降碳",
        "Body 2（交通端）：现代大运量公共交通（单车载数十至数百人）→ 减少路上私家车与油耗 → 降低尾气排放、改善城市空气",
        "Conclusion：重申现代技术（可再生能源 + 高效公交）能在不牺牲生活质量下更有效保护环境"
      ],
      "targetCollocations": [
        "raise living standards",
        "energy-efficient means of transport",
        "travel in a single vehicle",
        "carry far fewer passengers",
        "the number of private cars",
        "reduce exhaust emissions"
      ],
      "suggestedExamples": [
        "太阳能与风能替代传统燃煤取暖发电",
        "公交与地铁单次运载数十至数百名乘客对比私家车低载客率"
      ],
      "modelEssay": "Nowadays, an increasing number of people are concerned about the natural environment as society continues to raise living standards. However, whether traditional lifestyles are more environmentally friendly than modern ones remains a controversial issue. I disagree with this view, because modern renewable energy and advanced transportation systems enable contemporary lifestyles to be more sustainable.\n\nFirst, modern society has developed clean energy technologies that significantly reduce carbon emissions. In the past, people relied heavily on burning wood and coal for heating and cooking, which released large amounts of smoke and pollutants. By contrast, modern households and industries increasingly use renewable energy sources such as solar and wind power to generate electricity with minimal environmental impact. As a result, clean energy advancements allow people to maintain comfortable lives while causing far less pollution.\n\nFurthermore, modern transportation systems help reduce environmental pollution by providing more energy-efficient means of transport. Public transportation allows many people to travel in a single vehicle, which reduces the number of private cars on the road and lowers fuel consumption. For example, buses and trains can carry dozens or even hundreds of passengers at the same time, whereas private cars carry far fewer passengers. Consequently, modern public transit reduces exhaust emissions and improves urban air quality.\n\nIn conclusion, I believe modern lifestyles can be more environmentally friendly than traditional ones. Through the widespread adoption of renewable energy and efficient public transport, modern technology offers practical ways to protect the environment without sacrificing quality of life."
    },
    {
      "id": "t2-env-2",
      "task": "Task 2",
      "source": "剑雅专项 · 环保责任",
      "title": "个人 vs 政府大企业环保责任",
      "topic": "环境与交通",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that environmental protection is solely the responsibility of governments and large companies, while others believe individuals can also make a difference. Discuss both views and give your own opinion.",
      "promptZh": "有人认为环保完全是政府和大企业的责任，另一些人认为个人也能发挥作用。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：环保成焦点 → 立场（反对单方责任：既需个人日常行动，更离不开政府与企业系统发力）",
        "Body 1（个人端）：城市尾气与塑料垃圾源于日常消费 → 公交替代私家车降油耗 + 环保袋替代塑料袋减填埋垃圾 → 聚沙成塔",
        "Body 2（政府/企业端，用 At the same time 衔接）：拥有雄厚资金与政策杠杆 → 企业投清洁能源 + 政府出台政策与财政激励 → 从工业源头降碳",
        "Conclusion：个人习惯改变与机构制度投资双轮驱动、缺一不可"
      ],
      "targetCollocations": [
        "be solely the responsibility of",
        "adopt environmentally friendly habits",
        "reduce dependence on fossil fuels",
        "introduce supportive policies and provide financial incentives"
      ],
      "suggestedExamples": [
        "个人通勤选公共交通与购物用可重复使用环保袋",
        "企业投资风光发电与政府提供清洁能源财政补贴"
      ],
      "modelEssay": "Nowadays, an increasing number of people are concerned about the natural environment. However, whether individuals can make a difference in environmental protection remains a controversial issue. I disagree with the view that protecting the environment is solely the responsibility of governments and large companies, as ordinary citizens can also play a vital role.\n\nFirst, air pollution and household waste have become serious problems in urban areas due to high energy use and single-use products. Individuals can help address these issues by adopting greener daily habits. For instance, choosing public transportation rather than private cars reduces the number of fuel-powered vehicles on the road, thereby lowering fossil fuel consumption and exhaust emissions. Similarly, using reusable bags instead of disposable plastic bags directly cuts down on non-biodegradable plastic waste in landfills. Consequently, everyday choices by millions of citizens can accumulate into substantial environmental benefits.\n\nAt the same time, governments and large companies are uniquely equipped to drive large-scale progress because they possess greater financial resources and regulatory influence. For example, major corporations can invest heavily in renewable energy technologies, such as solar and wind power, which generate electricity with far lower carbon emissions than fossil fuels. Furthermore, governments can accelerate this clean energy transition by introducing supportive policies and providing financial incentives for green innovation. By combining public funding with corporate investment, these institutions can tackle pollution at its industrial source.\n\nIn conclusion, environmental protection requires joint efforts from both individuals and institutions. While individuals contribute meaningfully by changing daily consumption and travel habits, governments and large companies achieve broader systemic impact through policy support and renewable energy investment."
    },
    {
      "id": "t2-env-3",
      "task": "Task 2",
      "source": "剑 14 Test 2",
      "title": "物种灭绝是最主要环境问题吗？",
      "topic": "环境与交通",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people say that the main environmental problem of our time is the loss of particular species of plants and animals. Others say that there are more important environmental problems. Discuss both these views and give your own opinion.",
      "promptZh": "有人认为当今最主要的环境问题是特定动植物物种的灭绝，另一些人认为还有更重要的环境问题。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：引出生态危机焦点争议 → 立场（物种灭绝不可逆转，但气候变暖与极端污染是更根本的源头威胁）",
        "Body 1（物种灭绝重要性）：生物多样性维持生态链稳定与授粉/医药资源 → 一旦关键物种消失引发食物链崩塌与生态不可逆损失",
        "Body 2（更紧迫问题——气候与污染）：全球变暖、海平面上升与工业空气/水污染本身正是摧毁动植物栖息地的主因 → 既直接威胁人类饮水粮食安全，也间接加速物种灭绝",
        "Conclusion：治理气候变暖与污染是治本之策，从而同步保护濒危物种"
      ],
      "targetCollocations": [
        "loss of biodiversity",
        "irreversible ecological damage",
        "disrupt the natural food chain",
        "climate change and global warming",
        "destroy natural habitats"
      ],
      "suggestedExamples": [
        "蜜蜂等授粉昆虫减少直接冲击农作物产量与粮食链",
        "极端高温与森林火灾同时威胁人类沿海居住区与野生动物栖息地"
      ],
      "modelEssay": "Environmental degradation has become one of the most pressing challenges facing modern society. While some people argue that the extinction of specific plants and animals is the primary ecological concern today, others contend that broader threats such as climate change deserve greater priority. In my view, although biodiversity loss is alarming, tackling climate change and pollution is more urgent because they are the root causes of many ecological crises.\n\nOn the one hand, the disappearance of particular species can trigger irreversible damage to natural ecosystems. Every plant and animal plays a unique role in maintaining ecological balance, from pollinating crops to regulating pest populations. When a keystone species vanishes, the entire food chain can become unstable, which also threatens human access to food and potential medical discoveries derived from rare plants. Therefore, protecting endangered wildlife is undeniably vital for preserving ecological diversity.\n\nOn the other hand, global warming and widespread pollution pose an even greater threat because they affect the planet as a whole and directly accelerate habitat destruction. Rising global temperatures melt polar ice caps, intensify extreme weather events, and alter ocean currents, making vast areas uninhabitable for both wildlife and human communities. For instance, severe droughts and ocean acidification destroy coral reefs and forests far faster than direct hunting alone. Meanwhile, toxic air and water pollution immediately endanger public health across densely populated regions.\n\nIn conclusion, both species extinction and global environmental degradation require urgent action. However, I believe addressing climate change and industrial pollution is more fundamental, as stabilizing the global environment is essential to saving endangered habitats and securing humanity's future."
    },
    {
      "id": "t2-tech-1",
      "task": "Task 2",
      "source": "剑 18 Test 1",
      "title": "科学的首要目标是改善民生吗？",
      "topic": "科技与未来",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "The most important aim of science should be to improve people's lives. To what extent do you agree or disagree with this statement?",
      "promptZh": "科学最重要的目标应该是改善人们的生活。你在多大程度上同意或不同意这一说法？",
      "keyData": "",
      "logicChain": [
        "Intro：肯定科技重塑文明 → 立场（基本同意改善民生应为核心导向，但不应忽视无即时用途的基础研究）",
        "Body 1（主立论）：科研依赖庞大公共财政 → 纳税人期待解决疾病、气候与劳力短缺 → 生物医药疫苗 + 机器人/AI接管高危体力劳动 → 直接提升生活水平",
        "Body 2（让步补充）：若只追短期实用将阻碍长期突破 → 物理/深空基础研究虽无即时回报 → 数十年后却能催生半导体与无线通信等颠覆技术",
        "Conclusion：民生需求应引领主投向，同时须为基础科学保留充足资源"
      ],
      "targetCollocations": [
        "public funding",
        "tackle pressing challenges",
        "curiosity-driven research",
        "lay the foundation for groundbreaking innovations"
      ],
      "suggestedExamples": [
        "医疗生物技术研发救命疫苗，机器人与AI替代工厂及医院高危重复劳动",
        "量子力学与电磁波早期纯理论研究最终催生现代半导体与无线通信"
      ],
      "modelEssay": "Scientific progress has reshaped human civilization over the past century. While I largely agree that improving human well-being should be the primary goal of science, I also believe that fundamental research without immediate practical use deserves sustained support.\n\nOn the one hand, prioritizing human welfare is essential because scientific research relies heavily on public funding. Taxpayers naturally expect their financial contributions to address pressing real-world problems such as incurable diseases, climate change, and labor shortages. For example, advancements in medical biotechnology have produced life-saving vaccines, while robotics and artificial intelligence increasingly take over hazardous tasks in factories and hospitals. By focusing on tangible human needs, science directly raises living standards and enhances social stability.\n\nOn the other hand, restricting science solely to short-term practical goals could hinder long-term breakthroughs. Curiosity-driven research, such as theoretical physics or deep-space exploration, rarely yields immediate economic returns. However, historical evidence shows that basic discoveries often lay the foundation for transformative technologies decades later. For instance, early studies on quantum mechanics and electromagnetic waves eventually enabled the invention of modern semiconductors and wireless communication. Therefore, pure scientific inquiry remains indispensable for future innovation.\n\nIn conclusion, improving people's lives should undoubtedly guide the main direction of scientific investment. Nevertheless, governments and research institutions should still allocate sufficient resources to fundamental science, as today's abstract discoveries frequently become tomorrow's practical solutions."
    },
    {
      "id": "t2-tech-2",
      "task": "Task 2",
      "source": "剑 17 Test 2",
      "title": "儿童沉迷智能手机（原因 + 利弊）",
      "topic": "科技与未来",
      "type": "Report + Outweigh",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some children spend hours every day on their smartphones. Why is this? Do you think the advantages outweigh the disadvantages?",
      "promptZh": "一些儿童每天花数小时使用智能手机。原因是什么？你认为利大于弊还是弊大于利？",
      "keyData": "",
      "logicChain": [
        "Intro：点出儿童长时间使用手机现象 → 说明下文剖析原因 + 明确立场（认为弊大于利）",
        "Body 1（原因段）：① 算法与互动内容极强成瘾性（短视频/游戏即时反馈）+ ② 家长工作忙或同伴社交压力 → 手机成为低成本“电子保姆”与社交入口",
        "Body 2（利弊权衡段：先让步小利，再重击大弊）：虽能查学习资料、保持安全联络 → 但每天数小时沉迷导致近视/久坐健康损害、注意力碎片化及现实沟通能力退化 → 弊明显大于利",
        "Conclusion：重申商业设计驱动成瘾，其身心与学业负面代价远超信息便利"
      ],
      "targetCollocations": [
        "instant gratification",
        "sedentary lifestyle",
        "fragmented attention span",
        "face-to-face communication skills"
      ],
      "suggestedExamples": [
        "短视频与手游算法推送带来的即时多巴胺反馈导致儿童难以自控",
        "长期低头盯屏引发近视、缺乏体育锻炼及课堂专注力下降"
      ],
      "modelEssay": "Nowadays, it is increasingly common to see children spending several hours a day glued to smartphone screens. This habit stems mainly from engaging digital design and busy family schedules, and I believe its disadvantages clearly outweigh the advantages.\n\nTwo main factors explain why children devote so much time to smartphones. First, social media platforms and mobile games are deliberately engineered to provide instant gratification through personalized algorithms and colorful visuals, making it difficult for young users with limited self-control to stop. Second, many working parents rely on smartphones as a convenient way to keep their children occupied at home, while peer pressure also pushes youngsters to stay constantly connected online.\n\nAlthough smartphones offer certain conveniences, the drawbacks of prolonged daily use are far more serious. Admittedly, children can use educational apps to look up information or message family members in emergencies. However, spending hours on a screen encourages a sedentary lifestyle, which harms eyesight and physical fitness. More importantly, continuous exposure to fast-paced digital content leads to a fragmented attention span, undermining academic performance and weakening face-to-face communication skills.\n\nIn conclusion, children's excessive smartphone use is driven by addictive app design and modern parenting pressures. Overall, the long-term risks to their physical health, concentration, and social development far outweigh the limited educational benefits."
    },
    {
      "id": "t2-tech-3",
      "task": "Task 2",
      "source": "剑 16 Test 4",
      "title": "未来全面普及无人驾驶汽车的利弊",
      "topic": "科技与未来",
      "type": "Outweigh",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In the future all cars, buses and trucks will be driverless. The only people travelling inside these vehicles will be passengers. Do you think the advantages of driverless vehicles outweigh the disadvantages?",
      "promptZh": "未来所有轿车、公交车和卡车都将实现无人驾驶，车内只有乘客。你认为无人驾驶汽车的利大于弊还是弊大于利？",
      "keyData": "",
      "logicChain": [
        "Intro：引出自动驾驶全面普及趋势 → 立场（尽管存在就业与安全初期挑战，总体利明显大于弊）",
        "Body 1（优势段）：① 传感器与算法消除酒驾/疲劳驾驶/反应迟缓 → 大幅降低事故率、协同调度缓解拥堵；② 解放通勤时间与赋能老人残障人士独立出行",
        "Body 2（劣势让步与化解）：冲击出租车与货运司机就业 + 极端天气算法失误/网络安全隐患 → 但可通过职业再培训与更严格硬件冗余/法规逐步降低风险",
        "Conclusion：安全性提升、道路效率优化与出行普惠性使其长期净收益远超转型成本"
      ],
      "targetCollocations": [
        "autonomous vehicles",
        "eliminate human error",
        "ease traffic congestion",
        "cybersecurity vulnerabilities",
        "outweigh the potential drawbacks"
      ],
      "suggestedExamples": [
        "传感器毫秒级反应消除人类疲劳驾驶或分心引发的追尾事故",
        "货运及网约车司机转型至车队远程监控与维修保养岗位"
      ],
      "modelEssay": "With rapid progress in artificial intelligence and sensor technology, fully autonomous cars, buses, and trucks are widely expected to replace human-driven vehicles in the coming decades. Although this transition brings certain economic and technical challenges, I believe its advantages significantly outweigh the disadvantages.\n\nThe most compelling benefit of driverless transport is improved road safety and traffic efficiency. Most road accidents today result from human errors such as fatigue, speeding, or distracted driving. By contrast, autonomous vehicles rely on real-time cameras and radar sensors to react within milliseconds, eliminating emotional or careless mistakes. Furthermore, interconnected self-driving vehicles can coordinate speeds and maintain consistent distances, which helps ease traffic congestion and lower fuel consumption. Passengers can also use their commuting time productively instead of focusing on the road.\n\nNevertheless, two main drawbacks must be acknowledged. First, full automation will displace millions of professional taxi, bus, and truck drivers, creating short-term unemployment pressures. Second, automated systems remain vulnerable to software glitches, extreme weather, and potential cybersecurity attacks. However, governments and companies can mitigate these issues by funding vocational retraining programs for displaced workers and enforcing strict safety regulations before mass deployment.\n\nIn conclusion, while the shift toward driverless vehicles poses employment and technical risks that require careful management, the long-term gains in saving lives, reducing congestion, and enhancing mobility for elderly or disabled citizens far outweigh the drawbacks."
    },
    {
      "id": "t2-edu-1",
      "task": "Task 2",
      "source": "剑 18 Test 3",
      "title": "大学生专攻主修 vs 兼修他科",
      "topic": "教育与成长",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some university students want to learn about other subjects in addition to their main subjects. Others believe it is more important to give all their time and attention to studying for their major. Discuss both views and give your own opinion.",
      "promptZh": "一些大学生想在主修之外学习其他学科，另一些人认为应把全部精力投入主修专业。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：引出“专精主修 vs 跨科拓展”之争 → 立场（主修深度是根基，但兼修相关辅修学科具长期优势）",
        "Body 1（专攻主修）：医学、法律、机械/机器人工程等专业理论密度高 → 分散精力易学不精、达不到行业严苛准入门槛 → 全力深耕筑牢职业底座",
        "Body 2（兼修他科——工程跨学科实战例）：现实工程问题很少局限于单一学科 → 工程学生若兼修项目管理、编程或心理学 → 更能带队协作并设计安全易用的智能系统",
        "Conclusion：以主修为重心，搭配互补学科拓宽思维边界是最优路径"
      ],
      "targetCollocations": [
        "acquire in-depth expertise",
        "interdisciplinary thinking",
        "broaden one's intellectual perspective",
        "adapt to a rapidly changing job market"
      ],
      "suggestedExamples": [
        "工科学生在主修机器人/机械之外学习软件编程、项目管理或人机交互心理学，提升跨团队带队与系统落地能力"
      ],
      "modelEssay": "Whether university students should focus exclusively on their chosen major or also study additional subjects is a common debate in higher education. Although mastering a core discipline is vital, I believe that exploring supplementary subjects offers significant long-term advantages.\n\nOn the one hand, dedicating all available time to a single major allows students to acquire in-depth expertise. Many specialized professions, such as medicine, law, and mechanical engineering, demand rigorous technical training and extensive practice. If undergraduates divide their attention across unrelated courses, they may struggle to grasp complex core theories and fail to meet demanding industry standards upon graduation. Consequently, concentrated study helps students build a solid academic foundation for their immediate careers.\n\nOn the other hand, learning additional subjects fosters interdisciplinary thinking, which is increasingly valued in the modern workplace. Real-world challenges rarely fall neatly within the boundaries of one discipline. For example, an engineering student who also takes courses in project management or psychology is better equipped to lead technical teams and design user-friendly systems. Moreover, broadening one's knowledge base enhances adaptability, enabling graduates to pivot more smoothly if their primary industry undergoes technological disruption.\n\nIn conclusion, while a student's major should always remain their academic priority, studying complementary subjects outside their main field is equally valuable. Combining specialized depth with a broader intellectual perspective prepares graduates more effectively for complex future careers."
    },
    {
      "id": "t2-edu-2",
      "task": "Task 2",
      "source": "剑 15 Test 4",
      "title": "告诉孩子“只要努力就能成功”的利弊",
      "topic": "教育与成长",
      "type": "Advantages/Disadvantages",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In some cultures, children are often told that they can achieve anything if they try hard enough. What are the advantages and disadvantages of giving children this message?",
      "promptZh": "在一些文化中，孩子常被告知只要足够努力就能实现任何目标。向孩子传递这种信息有什么利与弊？",
      "keyData": "",
      "logicChain": [
        "Intro：引出普遍家庭教育观念 → 总体预览（能培养坚毅与自信，但若忽视天赋与现实约束也可能带来挫败与焦虑）",
        "Body 1（优势）：① 强化成长型思维（growth mindset），遇到困难时不轻言放弃、把失败当改进反馈；② 消除家庭背景自卑感，激发长期自律与进取心",
        "Body 2（弊端）：① 现实中能力、经济条件与行业竞争客观存在（如顶级体育/艺术领域）；② 孩子若竭尽全力仍未成功，易陷入自我怀疑、过度焦虑甚至怀疑努力毫无意义",
        "Conclusion：鼓励努力值得肯定，但应搭配务实的目标设定与抗压引导"
      ],
      "targetCollocations": [
        "develop resilience and perseverance",
        "build self-confidence",
        "unrealistic expectations",
        "suffer from burnout and self-doubt"
      ],
      "suggestedExamples": [
        "学习编程或外语时，坚持练习帮助普通学生跨越初期瓶颈",
        "部分学生因盲信“努力万能”而忽视个人兴趣差异，在激烈升学竞争中产生严重焦虑"
      ],
      "modelEssay": "In many societies, parents and teachers frequently encourage children by telling them that hard work alone can help them achieve any goal. While this message plays a positive role in shaping determination, it can also create unnecessary psychological pressure if taken too literally.\n\nThe primary advantage of this mindset is that it fosters resilience and a strong work ethic from an early age. When children believe that success depends on effort rather than fixed talent, they are more likely to stay motivated when facing difficult subjects such as mathematics or foreign languages. Instead of giving up after an initial failure, they view mistakes as opportunities to improve. Furthermore, this encouragement helps boost self-confidence, inspiring young people from modest backgrounds to aim higher and work steadily toward their ambitions.\n\nHowever, overemphasizing effort without acknowledging reality has clear disadvantages. Success in highly competitive fields, such as professional sports or music, often requires natural aptitude, timing, and financial resources alongside dedication. If children are led to believe that effort guarantees any outcome, they may set unrealistic expectations. When they work extremely hard yet still fall short, they can suffer from severe disappointment, anxiety, and self-doubt, mistakenly blaming themselves for lacking effort.\n\nIn conclusion, teaching children the value of perseverance is beneficial for building confidence and determination, provided it is balanced with realistic guidance. Adults should encourage consistent effort while helping young people recognize their genuine strengths and accept setbacks constructively."
    },
    {
      "id": "t2-edu-3",
      "task": "Task 2",
      "source": "剑 15 Test 2",
      "title": "电子阅读会彻底取代纸质书报吗？",
      "topic": "教育与成长",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In the future, nobody will buy printed newspapers or books because they will be able to read everything they want online without paying. To what extent do you agree or disagree with this statement?",
      "promptZh": "未来没有人会购买纸质报纸或书籍，因为人们可以在网上免费阅读一切想看的内容。你在多大程度上同意或不同意这一说法？",
      "keyData": "",
      "logicChain": [
        "Intro：数字阅读免费便利 → 立场（部分同意纸质新闻大幅萎缩，但完全不同意纸质书报会彻底消失）",
        "Body 1（纸质萎缩原因）：在线新闻更新快、手机免费即看且检索方便 → 传统日报订阅大跌、轻阅读全面线上化",
        "Body 2（纸质书不可替代性）：① 纸质书护眼且无弹窗干扰，适合深度学术与专业精读；② 优质出版物与权威报道需付费支撑作者版权，且实体书具有收藏与礼品情感价值",
        "Conclusion：数字与纸质阅读将长期共存，前者主打即时资讯，后者坚守深度阅读与版权精品"
      ],
      "targetCollocations": [
        "instant access to information",
        "digital reading devices",
        "deep reading without distractions",
        "protect intellectual property"
      ],
      "suggestedExamples": [
        "通勤时手机免费刷新闻替代早报，但备考专业技术书籍或经典文学仍偏好纸质翻阅与批注"
      ],
      "modelEssay": "The rise of the internet has transformed how people access news and literature, leading some to predict the complete disappearance of printed newspapers and books. While I agree that digital media will continue to reduce print sales—especially for daily news—I strongly disagree that nobody will buy physical publications in the future.\n\nAdmittedly, online platforms hold major advantages for quick information consumption. Breaking news websites and social media apps provide instant updates around the clock without requiring a subscription fee or physical delivery. For busy commuters, reading headlines on a smartphone is far more convenient and environmentally friendly than carrying a printed newspaper. As a result, traditional print journalism has already shrunk dramatically and is likely to decline further.\n\nHowever, printed books possess enduring qualities that free online content cannot fully replicate. First, paper books allow for deep, focused reading without eye strain or constant digital notifications, making them ideal for academic study and literature. Second, high-quality investigative journalism and authoritative textbooks require substantial time and expertise to produce; readers remain willing to pay for verified, well-edited publications rather than relying solely on unreliable free articles. Moreover, physical books carry emotional and aesthetic value as collectibles and meaningful gifts.\n\nIn conclusion, although free online reading will dominate fast news and casual browsing, printed books and specialized publications will not vanish completely. Both formats will coexist to serve different reading needs."
    },
    {
      "id": "t2-work-1",
      "task": "Task 2",
      "source": "剑 19 Test 2",
      "title": "缩短每周工作时间、延长周末（利弊权衡）",
      "topic": "职场与职业",
      "type": "Outweigh",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "The working week should be shorter and the weekend should be longer. Do you think the advantages outweigh the disadvantages?",
      "promptZh": "每周工作时间应该缩短，周末应该延长。你认为利大于弊还是弊大于利？",
      "keyData": "",
      "logicChain": [
        "Intro：指出四天工作制等缩短工时呼声 → 立场（在多数行业中利大于弊）",
        "Body 1（优势段）：① 充足休息降低职业倦怠，上班时专注度与单位小时产出更高 + ② 3 天周末带动旅游餐饮消费与家庭陪伴，提升身心健康与工作生活平衡",
        "Body 2（劣势让步与化解）：医疗、制造或客服等连续服务行业面临排班与人力成本上升压力 → 但通过智能化自动化提效与轮班制可大幅缓解，长期收益仍胜过短期摩擦",
        "Conclusion：虽然部分连续运营行业面临调整成本，但生产率提升与员工福祉改善使其利大于弊"
      ],
      "targetCollocations": [
        "work-life balance",
        "prevent occupational burnout",
        "boost hourly productivity",
        "operational and staffing costs"
      ],
      "suggestedExamples": [
        "程序员或研发工程师在充分休整后减少疲劳低效加班，提升代码质量与专注度",
        "周末延长促进体育锻炼、家庭聚会与短途文旅消费"
      ],
      "modelEssay": "In recent years, there have been growing calls to shorten the traditional working week and extend the weekend. Although this shift poses operational challenges for certain industries, I believe its overall benefits significantly outweigh the drawbacks.\n\nThe primary advantage of a shorter working week is the improvement in employee well-being and hourly productivity. With an extra day off, workers have sufficient time to recover from workplace stress, pursue physical exercise, and spend quality time with their families. As a result, they return to work with sharper focus and lower rates of occupational burnout. For instance, several technology firms piloting four-day schedules have reported higher staff retention and steady project output, while extended weekends also stimulate leisure and tourism spending.\n\nAdmittedly, reducing weekly working hours creates logistical difficulties for sectors that require continuous operation. Hospitals, manufacturing plants, and customer service centers cannot simply close for three days a week, meaning businesses may need to hire additional staff or rearrange shift schedules, temporarily raising labor costs. However, modern automation tools and flexible rotating shifts can largely offset these pressures over time.\n\nIn conclusion, while transitioning to a shorter working week demands careful scheduling and initial cost adjustments, the resulting gains in mental health, work-life balance, and sustainable productivity make it a net positive development."
    },
    {
      "id": "t2-work-2",
      "task": "Task 2",
      "source": "剑 17 Test 3",
      "title": "医生与工程师应留在本国还是自由出国工作？",
      "topic": "职场与职业",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that professionals, such as doctors and engineers, should be required to work in the country where they did their training. Others believe they should be free to work in another country if they wish. Discuss both views and give your own opinion.",
      "promptZh": "有人认为医生和工程师等专业人才应当被要求留在接受培养的国家工作，另一些人认为他们应有自由出国工作的权利。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：高技能人才跨国流动争议 → 立场（理解防止人才流失的担忧，但应尊重个人迁徙自由并以激励而非强制留人）",
        "Body 1（要求留本国理由）：医学与工程高等教育高度依赖本国公共财政补贴与师资设施 → 若毕业即赴海外易导致本土医疗/基建“人才流失（brain drain）”与公共投入回报失衡",
        "Body 2（支持自由流动理由）：① 个人有权追求更佳科研条件、薪酬与职业发展；② 强制限制削弱创新活力与国际技术交流，归国专家往往带回更先进经验；合理方式是改善本土待遇或设奖学金服务期协议而非全面禁令",
        "Conclusion：不应强制限制从业地点，而应通过提升薪酬与科研环境吸引人才自觉留任"
      ],
      "targetCollocations": [
        "brain drain",
        "freedom of career choice",
        "attract and retain talent",
        "improve domestic working conditions"
      ],
      "suggestedExamples": [
        "工程师赴海外顶尖实验室积累芯片或机器人量产经验后，推动跨国技术合作或回国创业",
        "部分国家对全额公费医学生设定短期基层服务期，而对自费生充分保留海外就业自由"
      ],
      "modelEssay": "Whether skilled professionals like doctors and engineers should be obliged to remain in the country that trained them is a widely debated issue. While restricting their movement aims to protect domestic public services, I believe individuals should remain free to choose where they work.\n\nThose who favor requiring graduates to stay point to the high cost of specialized training. Medical schools and engineering universities often rely heavily on taxpayer subsidies to fund laboratories, hospitals, and faculty. When top graduates immediately emigrate for higher salaries abroad, their home countries suffer from a severe brain drain, leaving local communities short of essential medical care and technical expertise. From a fairness perspective, expecting professionals to contribute domestically for at least a few years seems reasonable.\n\nOn the other hand, forcing skilled workers to remain at home infringes upon personal freedom and can actually hinder national progress. Engineers and doctors often move abroad to access advanced research facilities, collaborate with global experts, and realize their full potential. In many cases, professionals who gain international experience later return or invest back home, transferring valuable knowledge and technology. Moreover, mandatory restrictions rarely keep morale high; improving domestic wages, research funding, and workplace conditions is a far more sustainable way to retain talent.\n\nIn conclusion, although talent flight creates real challenges for developing economies, professionals should not be legally barred from working overseas. Governments should focus on offering competitive opportunities and targeted public-scholarship contracts rather than imposing blanket bans."
    },
    {
      "id": "t2-work-3",
      "task": "Task 2",
      "source": "剑 14 Test 4",
      "title": "越来越多人选择自由职业（原因 + 弊端）",
      "topic": "职场与职业",
      "type": "Report + Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Nowadays many people choose to be self-employed, rather than to work for a company or organisation. Why might this be the case? What could be the disadvantages of being self-employed?",
      "promptZh": "如今越来越多人选择自由职业/自主创业，而非在公司或机构工作。原因是什么？自由职业有什么弊端？",
      "keyData": "",
      "logicChain": [
        "Intro：点出脱离传统坐班转向自由职业的趋势 → 概括下文剖析动因与潜在弊端",
        "Body 1（原因段）：① 远程办公与数字平台（设计、编程、咨询接单）降低创业门槛，可自主安排时间、兼顾家庭并掌握项目自主权；② 不满传统企业僵化层级与收入封顶",
        "Body 2（弊端段）：① 收入不稳定、缺少固定带薪休假与医保社保保障；② 独立承担全部税务行政与客户催款压力，长期居家缺乏团队交流易产生孤独与过度加班",
        "Conclusion：自由职业带来时间与自主红利，但需要极强的财务缓冲与自律能力应对不确定性"
      ],
      "targetCollocations": [
        "self-employed workers",
        "flexible working schedule",
        "lack of financial stability",
        "employee benefits and paid leave"
      ],
      "suggestedExamples": [
        "软件开发者或设计师通过线上接单自由安排作息，但遇到行业淡季或客户拖款时面临现金流焦虑"
      ],
      "modelEssay": "In recent years, a growing number of workers have opted for self-employment rather than taking traditional salaried jobs at companies. This shift is driven mainly by the desire for autonomy and digital opportunities, yet it also carries notable financial and personal risks.\n\nTwo key factors explain why self-employment has become increasingly attractive. First, high-speed internet and online freelance platforms make it far easier for individuals—such as software developers, designers, and consultants—to reach global clients without significant startup capital. Second, working independently offers greater control over daily schedules and project choices. Many professionals prefer avoiding rigid office hierarchies and long commutes, allowing them to achieve a healthier balance between career and family responsibilities.\n\nDespite this flexibility, being self-employed involves serious disadvantages. Most importantly, independent workers face income instability, as earnings fluctuate from month to month depending on client demand. Unlike corporate employees, they typically lack paid sick leave, employer-sponsored health insurance, and guaranteed pension contributions. Additionally, self-employed individuals must handle marketing, accounting, and tax compliance entirely on their own, which often leads to longer working hours and social isolation.\n\nIn conclusion, people choose self-employment primarily for schedule flexibility and professional independence made possible by modern technology. However, unstable income, limited social benefits, and heavy administrative pressure remain significant drawbacks that require careful financial planning."
    },
    {
      "id": "t2-soc-1",
      "task": "Task 2",
      "source": "剑 18 Test 2",
      "title": "农村人口向城市迁移（原因与影响）",
      "topic": "社会与城市",
      "type": "Report",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In many countries around the world, rural people are moving to cities. Why is this happening? What are the effects of this trend?",
      "promptZh": "世界许多国家农村人口正迁往城市。为什么会发生这种现象？这一趋势带来了什么影响？",
      "keyData": "",
      "logicChain": [
        "Intro：改写全球城乡人口迁移趋势 → 客观总起（源于就业与公共服务差距，给城乡两端带来压力）",
        "Body 1（原因段，客观因果）：① 农业机械化减少乡村人工需求 + 城市多元高薪岗位吸引；② 城市拥有优质教育、先进医疗与可靠公共交通 → 家庭为下一代迁移",
        "Body 2（影响段，城乡两端对比）：① 城市端：住房、交通、水电超负荷 → 推高生活成本、拥堵与空气污染；② 农村端：青壮年技术劳力流失 → 加速老龄化、削弱农业与传统社区活力",
        "Conclusion：总结经济与公共资源不均推动迁移，长期考验城乡均衡发展"
      ],
      "targetCollocations": [
        "rural-to-urban migration",
        "agricultural mechanization",
        "place immense strain on urban infrastructure",
        "an aging population"
      ],
      "suggestedExamples": [
        "农业收割机械化普及替代大量农村手工劳动力，促使青壮年赴大城市工业/科技园区就业",
        "大城市早高峰交通拥堵、高房价对比乡村留守老人社区空心化"
      ],
      "modelEssay": "In many parts of the world, a growing number of people are leaving rural areas to settle in urban centers. This trend is primarily driven by economic opportunities and superior public services in cities, and it has created serious pressures for both urban and rural communities.\n\nTwo main factors explain this ongoing rural-to-urban migration. First, modern agricultural mechanization has significantly reduced the demand for manual farm labor, leaving fewer local jobs in the countryside. By contrast, cities offer diverse industries and higher wages, attracting rural workers who seek better employment prospects. Second, urban areas generally provide far better access to quality education, advanced healthcare, and reliable public transportation. As a result, many families relocate to cities to improve their living standards and secure a brighter future for their children.\n\nHowever, this demographic shift brings several negative consequences. In major cities, rapid population growth places immense strain on housing, transportation networks, and public utilities, leading to soaring living costs, severe traffic congestion, and worsened air pollution. At the same time, rural regions suffer from a steady loss of young, skilled workers. This outflow accelerates population aging in villages, weakens local agricultural production, and gradually erodes traditional rural communities.\n\nIn conclusion, the movement from rural areas to cities stems mainly from unequal job opportunities and public resources. While urbanization may benefit individual migrants economically, it simultaneously overburdens metropolitan infrastructure and threatens the long-term vitality of the countryside."
    },
    {
      "id": "t2-soc-2",
      "task": "Task 2",
      "source": "剑 19 Test 1",
      "title": "竞争 vs 合作（真题复盘升级版）",
      "topic": "社会与城市",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that competition at work, at school and in daily life is a good thing. Others believe that we should try to cooperate more, rather than competing against each other. Discuss both views and give your own opinion.",
      "promptZh": "有人认为工作、学校和生活中的竞争是好事，另一些人认为应该多合作而非互相竞争。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：引出竞争与合作争议 → 立场（良性竞争激发个人卓越，但现代社会合作更为核心）",
        "Body 1（竞争端）：明确适用场景（个人奖学金/晋升等需个人自驱的场景）→ 激发主观能动性、跳出舒适区 → 达成个人潜能极限",
        "Body 2（合作端）：清晰分工最大化团队效能 → 工程项目微案例（技术专家搞系统设计 + 协调者管进度沟通）→ 实现整体远超单打独斗",
        "Conclusion：两者互补而非互斥，但现代学术与职业成就更依赖集体协作"
      ],
      "targetCollocations": [
        "individual initiative",
        "clear division of labor",
        "make full use of each member's strengths",
        "achieve far greater results than individuals working alone",
        "complementary rather than mutually exclusive"
      ],
      "suggestedExamples": [
        "工程开发团队中技术专家负责系统架构设计，协调者统筹进度与跨部门沟通",
        "学校奖学金或科技竞赛激发学生走出舒适区主动钻研"
      ],
      "modelEssay": "Whether people should prioritize competition or cooperation at school, at work, and in daily life is widely debated. While healthy competition drives individual excellence, I believe that cooperation is more essential in modern society.\n\nOn the one hand, moderate competition can be beneficial in situations that require personal motivation and rapid skill development. When individuals compete against each other for limited scholarships or promotions, they tend to work harder and take greater individual initiative to improve their performance. For example, academic contests encourage students to push beyond their comfort zones and reach their personal potential. Therefore, competition serves as an effective catalyst for self-improvement when tasks depend primarily on individual effort.\n\nOn the other hand, cooperation maximizes a team's overall performance through a clear division of labor. As individuals possess distinct strengths across different fields, working together enables them to develop more effective solutions when facing complex problems. For example, in an engineering project, technical specialists focus on system design while coordinators manage schedules and communication across departments. When each member fulfills their specific role, the team can achieve far greater results than individuals working alone. Consequently, cooperation plays an indispensable role in tackling large-scale tasks in both workplaces and schools.\n\nIn conclusion, competition and cooperation are complementary rather than mutually exclusive. In my view, while moderate competition motivates individuals to reach their personal potential, cooperation is more essential because modern academic and professional achievements increasingly depend on collective effort."
    },
    {
      "id": "t2-soc-3",
      "task": "Task 2",
      "source": "剑 15 Test 1",
      "title": "买房取代租房现象的动因与影响",
      "topic": "社会与城市",
      "type": "Report + Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In some countries, owning a home rather than renting one is very important for people. Why might this be the case? Do you think this is a positive or negative situation?",
      "promptZh": "在一些国家，买房而非租房对人们非常重要。为什么会出现这种情况？你认为这是积极还是消极现象？",
      "keyData": "",
      "logicChain": [
        "Intro：点出重视置业文化现象 → 剖析安全感与资产动因，并判断总体既有稳定性红利也有高负债隐忧（利弊并存但需防过度挤压生活）",
        "Body 1（原因段）：① 稳定性与租房不安感（不用担心涨租或被赶走，且学区/社区归属更稳）；② 房产长期保值增值的财富积累观念与家庭传统",
        "Body 2（正负评价段）：① 积极面：激励储蓄自律、为退休留稳定居所；② 消极面：过度执念推高房价与房贷压力，挤占年轻人创业/教育/消费资金，并降低跨城换工作流动性",
        "Conclusion：追求安居本身合理，但社会需完善长租保障以减轻年轻人过度背负房贷"
      ],
      "targetCollocations": [
        "sense of security and stability",
        "long-term financial investment",
        "heavy mortgage burden",
        "reduce geographic mobility"
      ],
      "suggestedExamples": [
        "年轻人为凑首付压缩自我提升与消费开支，甚至因绑定房产错过其他城市高薪机会"
      ],
      "modelEssay": "In many societies, purchasing a house is regarded as a major life milestone compared with renting. This strong preference stems from desires for security and long-term asset building, and I believe it brings both financial stability and serious economic burdens.\n\nTwo main reasons explain why homeownership holds such importance. First, owning a property provides a lasting sense of stability. Unlike tenants, homeowners do not have to worry about sudden rent increases or unexpected evictions, allowing families to settle comfortably in one neighborhood near good schools. Second, real estate is widely viewed as a reliable long-term investment; paying a mortgage gradually builds personal equity, whereas monthly rent offers no financial return.\n\nEvaluating this mindset reveals a mixture of positive and negative consequences. On the positive side, aspiring to buy a home motivates young adults to save responsibly and provides financial security in retirement once the mortgage is paid off. On the negative side, an obsession with homeownership fuels fierce market demand and skyrocketing housing prices. Many young professionals take on crushing mortgages that consume most of their monthly income, leaving little room for career risks, leisure, or further education, while also limiting their willingness to relocate for better job opportunities.\n\nIn conclusion, people prioritize owning a home because it promises security and wealth accumulation. Although this encourages financial planning, excessive social pressure to buy can harm living standards unless reliable long-term rental protections are also available."
    },
    {
      "id": "t2-health-1",
      "task": "Task 2",
      "source": "剑 16 Test 3",
      "title": "是否应对高糖食品加价以减少摄入？",
      "topic": "健康与生活",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Many manufactured food and drink products contain high levels of sugar, which causes many health problems. Sugary products should be made more expensive to encourage people to consume less sugar. Do you agree or disagree?",
      "promptZh": "许多加工食品和饮料含糖量极高并引发健康问题。应该提高含糖食品价格以鼓励人们减少糖分摄入。你同意还是不同意？",
      "keyData": "",
      "logicChain": [
        "Intro：点出高糖饮食引发肥胖与糖尿病危机 → 立场（赞成对含糖饮料/加工食品征税加价，但必须配合健康教育与平价替代）",
        "Body 1（支持加价理由）：① 经济价格杠杆直接影响日常冲动购买（类似烟草税成功经验），倒逼厂商主动减糖改配方；② 额外税收可用于补贴公共医疗与体育设施",
        "Body 2（局限与配套）：单纯加价可能加重低收入群体负担且对重度嗜甜者效果有限 → 须强制营养标签醒目警示 + 补贴新鲜果蔬与学校健康教育",
        "Conclusion：适度“糖税”加价是有效抓手，结合标签监管与饮食教育效果最佳"
      ],
      "targetCollocations": [
        "sugar-sweetened beverages",
        "obesity and diabetes",
        "financial disincentive",
        "low-income households",
        "mandatory nutrition labeling"
      ],
      "suggestedExamples": [
        "含糖碳酸饮料加税后，部分饮料厂商为保价格竞争力主动推出低糖或无糖配方"
      ],
      "modelEssay": "The widespread consumption of processed foods and drinks packed with added sugar has contributed significantly to rising rates of obesity and diabetes. Raising the price of sugary products through taxation is often proposed as a solution. I largely agree with this measure, provided it is accompanied by public health education and healthier alternatives.\n\nIncreasing the cost of sugary products can serve as an effective financial disincentive. Because many people buy snacks and soft drinks out of habit or convenience, higher retail prices naturally encourage consumers to cut back or switch to cheaper, sugar-free options such as plain water. Furthermore, just as tobacco taxes have encouraged manufacturers to rethink marketing strategies, a sugar tax motivates food companies to reformulate their recipes with lower sugar levels to stay price-competitive. Governments can also reinvest the extra tax revenue directly into public healthcare and community sports programs.\n\nHowever, relying solely on higher prices has notable limitations. Critics rightly point out that consumption taxes disproportionately affect low-income families, who often depend on inexpensive processed foods. Moreover, price increases alone may not change habits if consumers remain unaware of hidden sugars in everyday sauces or cereals. Therefore, higher prices should be combined with clear, front-of-package nutrition labels and subsidies that make fresh fruits and vegetables more affordable.\n\nIn conclusion, making sugary foods and drinks more expensive is a practical step toward curbing excessive sugar intake and easing healthcare burdens. Nevertheless, lasting dietary improvements require pairing price policies with accessible healthy foods and clear nutritional awareness."
    },
    {
      "id": "t2-health-2",
      "task": "Task 2",
      "source": "剑 17 Test 4",
      "title": "越来越多患者选择替代疗法（原因 + 评价）",
      "topic": "健康与生活",
      "type": "Report + Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In recent years, more and more people with health problems are choosing to use alternative medicines and treatments instead of visiting their usual doctor. Do you think this is a positive or negative development?",
      "promptZh": "如今越来越多有健康问题的人选择使用替代医学和疗法（如针灸、草药、推拿等），而非去看常规医生。你认为这是积极还是消极趋势？",
      "keyData": "",
      "logicChain": [
        "Intro：点出患者转向替代医学的趋势 → 立场（作为辅助调理有价值，但若完全取代正规医院诊治则总体偏消极/高风险）",
        "Body 1（替代疗法的吸引点）：公立医院预约排队久、问诊匆忙且部分慢痛/失眠用西药有副作用 → 针灸、草药或理疗注重整体调理与医患沟通，缓解慢性不适有一定帮助",
        "Body 2（取代常规医生的严重风险）：① 缺乏严格双盲临床试验证实疗效，面对感染、肿瘤等急重症极易延误最佳黄金治疗期；② 部分非正规草药或机构缺乏质量监管，可能产生肝肾毒性或交叉污染",
        "Conclusion：替代疗法只适合在正规确诊后作为补充舒缓手段，不应取代循证现代医疗"
      ],
      "targetCollocations": [
        "alternative medicines and treatments",
        "conventional medical care",
        "rigorous clinical trials",
        "delay proper diagnosis and treatment"
      ],
      "suggestedExamples": [
        "针灸与物理推拿辅助缓解慢性腰背酸痛，但急性肺炎或早期肿瘤绝不能仅靠草药拖延治疗"
      ],
      "modelEssay": "In recent years, a growing number of patients have turned to alternative therapies—such as herbal remedies, acupuncture, and chiropractic care—instead of consulting conventional doctors. While certain complementary practices can ease minor chronic symptoms, relying on them as a replacement for mainstream medical care is largely a negative development.\n\nSeveral reasons explain why alternative treatments appeal to modern patients. Traditional healthcare clinics are frequently overcrowded, leaving doctors with only minutes per appointment, whereas alternative practitioners often spend more time listening to patients and addressing lifestyle stress. In addition, people suffering from long-term conditions like back pain or insomnia sometimes prefer natural remedies to avoid the side effects of prescription drugs. For mild, non-urgent discomfort, these approaches can provide welcome psychological and physical relief.\n\nNevertheless, replacing conventional doctors with unproven treatments carries grave health risks. Unlike mainstream pharmaceuticals, many alternative therapies have not passed rigorous clinical trials to verify their safety, dosage, and effectiveness. If patients with serious conditions—such as bacterial infections, heart disease, or early-stage cancer—avoid hospital diagnostics, they risk delaying life-saving intervention until the illness becomes critical. Furthermore, poorly regulated herbal supplements can trigger unexpected allergic reactions or interact dangerously with standard medications.\n\nIn conclusion, although alternative therapies may play a useful supportive role in managing chronic stress or pain, abandoning regular medical checkups in favor of unverified treatments is risky. Patients should treat alternative options strictly as complements to, rather than substitutes for, evidence-based medicine."
    },
    {
      "id": "t2-health-3",
      "task": "Task 2",
      "source": "剑 18 Test 4",
      "title": "全球人均寿命延长的利弊",
      "topic": "健康与生活",
      "type": "Advantages/Disadvantages",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In many countries, people are now living longer than ever before. Some people say an ageing population creates problems for governments. Other people think there are benefits if society has more elderly people. To what extent do the advantages of having an ageing population outweigh the disadvantages?",
      "promptZh": "许多国家人口寿命比以往更长。有人认为老龄化给政府带来难题，另一些人认为社会拥有更多老年人也有益处。老龄化的利大于弊还是弊大于利？",
      "keyData": "",
      "logicChain": [
        "Intro：长寿带来全球人口老龄化 → 立场（家庭与经验红利可观，但财政与劳动力收缩的挑战在短期内更为严峻，须制度改革应对）",
        "Body 1（优势）：① 老年人拥有几十年职业经验、工匠精神与社会智慧，可担任顾问或社区志愿者；② 健朗祖辈协助照看孙辈，释放年轻父母职场生产力并稳固家庭纽带",
        "Body 2（挑战/弊端）：① 养老金支出暴涨与适龄纳税劳动力萎缩造成财政赤字；② 慢性病护理与医疗床位需求激增 → 若不延迟退休与引入辅助科技，公共预算将难以为继",
        "Conclusion：人均寿命延长是医疗胜利，但经济上目前压力大于红利，需靠弹性退休与智慧养老转化优势"
      ],
      "targetCollocations": [
        "ageing population",
        "pension and healthcare systems",
        "shrinking working-age workforce",
        "valuable life and professional experience"
      ],
      "suggestedExamples": [
        "退休资深工程师以兼职顾问身份带教青年团队，但同时国家社保基金面临抚养比下降的现实压力"
      ],
      "modelEssay": "Advances in medicine, nutrition, and living conditions have enabled people around the world to live longer than ever before. While an ageing population offers valuable social benefits, I believe the economic and healthcare pressures it creates currently outweigh the advantages unless societies adapt promptly.\n\nHaving more older citizens brings several meaningful benefits to families and communities. First, senior professionals possess decades of practical expertise and wisdom; many retired engineers, teachers, and managers can continue contributing as part-time mentors, consultants, or community volunteers. Second, healthy grandparents frequently help care for grandchildren, enabling younger parents to stay active in the workforce while strengthening intergenerational family bonds.\n\nHowever, the rapid growth of the elderly demographic places severe strain on national economies and public services. As birth rates fall alongside rising life expectancy, a shrinking working-age population must support a much larger number of retirees through taxes. Consequently, government pension funds face mounting deficits, while public hospitals struggle with rising demand for long-term geriatric care and chronic disease treatment. Without raising retirement ages or investing in assistive eldercare technologies, these fiscal pressures can slow overall economic growth.\n\nIn conclusion, longer life expectancy is undoubtedly a triumph of human progress, and older citizens enrich society with experience and family support. Nevertheless, in terms of public finance and labor supply, the structural challenges of an ageing population outweigh its immediate benefits, calling for proactive pension and healthcare reforms."
    },
    {
      "id": "t1-dyn-1",
      "task": "Task 1",
      "source": "剑 21 Test 1",
      "title": "美国四大行业就业人数（1960–2020）",
      "topic": "动态图",
      "type": "Line Graph",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The line graph below shows the number of jobs in four sectors of the economy in the US between 1960 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "折线图（1960–2020 美国四大行业就业人数，单位百万）：\n• 制造业 Manufacturing：1960 年约 15m → 1980 年达全期峰值 20m → 2000 年降至 17m → 2020 年降至 13m\n• 零售业 Retail：1960 年 6m → 稳步上升至 2000 年 15m → 2020 年达 16m\n• 医疗保健 Healthcare：1960 年仅 2m（最少）→ 2000 年飙升至约 11m → 2020 年达 16m（追平零售）\n• 农业 Agriculture：1960 年 6m → 1980 年腰斩至 3m → 至 2000 年平稳 → 2020 年降至 2m（1980 起始终最少）",
      "keyData": "Manufacturing: 15m(1960)→20m(1980峰值)→17m(2000)→13m(2020) | Retail: 6m(1960)→15m(2000)→16m(2020) | Healthcare: 2m(1960)→11m(2000)→16m(2020追平) | Agriculture: 6m(1960)→3m(1980)→3m(2000)→2m(2020)",
      "logicChain": [
        "Intro：改写题干（US four economic sectors, 1960–2020）",
        "Overview：零售与医疗持续增长并在 2020 年并列最大；制造业 1980 达峰后大幅下降；农业整体走低且 1980 起始终最少",
        "Body 1（Manufacturing + Retail）：制造业 15m→20m 峰值→17m→13m；对比零售从 6m 稳升至 15m 再到 16m",
        "Body 2（Healthcare + Agriculture）：医疗从最低 2m 飙升至 11m 到 16m（追平零售）；农业 6m 腰斩至 3m 稳至 2000 年后降至 2m"
      ],
      "targetCollocations": [
        "stood at A in 1960",
        "reach a peak for the entire period of",
        "employed the fewest workers",
        "matching the retail sector"
      ],
      "suggestedExamples": [],
      "modelEssay": "The line graph illustrates changes in the number of employees across four economic sectors in the US between 1960 and 2020.\n\nOverall, employment in retail and healthcare grew continuously to become the two largest sectors by 2020. Conversely, manufacturing declined significantly after peaking in 1980, while agriculture followed a downward trend and remained the smallest employer from 1980 onwards.\n\nIn 1960, manufacturing had the largest workforce at roughly 15 million, rising to a peak for the entire period of 20 million in 1980. However, this figure fell to 17 million in 2000, before dropping further to 13 million in 2020. By contrast, retail employment stood at 6 million in 1960 and climbed steadily to 15 million in 2000, eventually reaching 16 million by 2020.\n\nMeanwhile, healthcare started with the fewest workers at only 2 million in 1960, before surging to approximately 11 million in 2000 and 16 million in 2020, matching the retail sector. By comparison, employment in the agricultural sector stood at 6 million in 1960, halved to 3 million by 1980, and then remained relatively stable until 2000, before declining to 2 million in 2020."
    },
    {
      "id": "t1-dyn-2",
      "task": "Task 1",
      "source": "剑 15 Test 2",
      "title": "加勒比海岛游客人数（2010–2017）",
      "topic": "动态图",
      "type": "Line Graph",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The graph below shows the number of tourists visiting a particular Caribbean island between 2010 and 2017. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "三线动态折线图（2010–2017 加勒比某岛游客数，单位百万）：\n• 总游客数 Total：2010 年 1.0m → 持续上升至 2015 年 2.75m → 2016 年持平后 2017 年升至 3.5m\n• 岛上住宿游客 Staying on island：2010 年约 0.75m → 2013 年升至 1.5m → 2013–2015 年稳在 1.5m → 2016 年略跌后回升至 1.5m\n• 邮轮游客 Staying on cruise ships：2010 年 0.25m → 波动小幅至 2013 年 0.5m → 随后急剧飙升，2015 年底反超住岛游客，2017 年达 2.0m",
      "keyData": "Total: 1.0m(2010)→2.75m(2015)→3.5m(2017) | Island stay: 0.75m(2010)→1.5m(2013-2015)→1.5m(2017) | Cruise: 0.25m(2010)→0.5m(2013)→overtook in 2015→2.0m(2017)",
      "logicChain": [
        "Intro：改写 2010–2017 加勒比海岛两类游客及总人次（in millions）",
        "Overview：总游客翻超 3 倍；前中期以住岛游客为主，2015 年后邮轮游客反超成为最大主力",
        "Body 1（Total + Cruise 飙升线）：总量从 1.0m 稳增至 3.5m；邮轮从 0.25m 起步慢升至 2013 年 0.5m，随后 4 年暴涨 4 倍达 2.0m",
        "Body 2（Island stay 平台线）：2010 年 0.75m 占绝对大头，2013 年翻倍到 1.5m 后基本维持平台期（2016 微降至约 1.25m 再回 1.5m），于 2015 年起被邮轮超越"
      ],
      "targetCollocations": [
        "more than tripled",
        "overtook the number of",
        "remained relatively unchanged at",
        "experienced rapid growth"
      ],
      "suggestedExamples": [],
      "modelEssay": "The line graph illustrates the number of tourists visiting a Caribbean island from 2010 to 2017, broken down into visitors staying on cruise ships, those staying on the island, and the overall total.\n\nOverall, total tourist arrivals more than tripled over the seven-year period. While island-staying visitors accounted for the majority of tourists in the earlier years, cruise ship passengers experienced dramatic growth from 2013 onwards and overtook island visitors by late 2015.\n\nTotal visitor numbers stood at 1 million in 2010 and rose steadily to 2.75 million in 2015, before stabilizing briefly and climbing to a peak of 3.5 million in 2017. Cruise ship tourists began as the smaller group at just 0.25 million in 2010 and increased gradually to 0.5 million by 2013. Thereafter, cruise arrivals surged sharply, quadrupling to reach 2 million in 2017.\n\nBy contrast, the number of visitors staying on the island started higher at roughly 0.75 million in 2010 and doubled to 1.5 million in 2013. This figure then plateaued at 1.5 million until 2015, dipped slightly to around 1.25 million in 2016, and recovered to 1.5 million in 2017."
    },
    {
      "id": "t1-stat-1",
      "task": "Task 1",
      "source": "剑 15 Test 1",
      "title": "澳洲五城咖啡茶饮消费习惯",
      "topic": "静态图",
      "type": "Static Bar",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The chart below shows the results of a survey about people's coffee and tea buying and drinking habits in five Australian cities. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "静态柱状图（单一 4 周调查期，严禁使用 rose / declined 等时间趋势词！）：\n• 去咖啡馆喝咖啡/茶：Melbourne ~64%，Hobart ~63%，Sydney ~60%+，Brisbane ~56%，Adelaide ~49%（唯一低于半数且略低于速溶）\n• 买速溶咖啡 Instant：Hobart ~54%，Brisbane ~52%，Adelaide 50%，Melbourne ~48%，Sydney ~46%\n• 买现磨咖啡 Fresh：Sydney ~44%，Melbourne ~42%，Hobart ~37%，Adelaide ~34%，Brisbane ~33%（五城均垫底）",
      "keyData": "Cafe: Mel 64%, Hob 63%, Syd 60%+, Bri 56%, Ade 49% | Instant: Hob 54%, Bri 52%, Ade 50%, Mel 48%, Syd 46% | Fresh: Syd 44%, Mel 42%, Hob 37%, Ade 34%, Bri 33%",
      "logicChain": [
        "Intro：改写五座澳洲城市居民在四周内的咖啡茶饮购买及饮用调查（compares）",
        "Overview：去咖啡馆在四城最普遍（唯独 Adelaide 例外）；买现磨咖啡在所有城市均最冷门",
        "Body 1（去咖啡馆横向排序）：Melbourne(64%) 与 Hobart(63%) 领跑 → Sydney(60%+) 与 Brisbane(56%) 紧随 → Adelaide(49%) 唯一低于 50% 且略低于速溶(50%)",
        "Body 2（速溶与现磨对比）：速溶各城维持 46%–54%（Hobart 最高）；现磨在各地占比最小（Sydney 44%、Melbourne 42%，其余低于 38%）"
      ],
      "targetCollocations": [
        "with the sole exception of",
        "accounted for the highest proportion at",
        "followed closely by",
        "the least popular behavior"
      ],
      "suggestedExamples": [],
      "modelEssay": "The bar chart compares residents' coffee and tea purchasing and drinking habits across five Australian cities over a four-week period.\n\nOverall, visiting a cafe for coffee or tea was the most common habit in four of the five cities, with the sole exception of Adelaide. By contrast, buying fresh coffee was consistently the least popular behavior across all locations.\n\nGoing to a cafe accounted for the highest proportions in Melbourne and Hobart, at approximately 64% and 63% respectively, followed closely by Sydney at just over 60% and Brisbane at around 56%. Adelaide was the only city where fewer than half of respondents visited a cafe, at roughly 49%, slightly behind its figure for instant coffee (50%).\n\nMeanwhile, purchasing instant coffee remained relatively high across every city, peaking in Hobart at about 54% and standing between 46% and 52% in the other four cities. Finally, fresh coffee attracted the smallest shares of consumers everywhere, reaching just over 40% in Sydney (44%) and Melbourne (42%), while remaining below 38% in Hobart, Adelaide, and Brisbane."
    },
    {
      "id": "t1-stat-2",
      "task": "Task 1",
      "source": "剑 15 Test 4",
      "title": "人类学毕业生去向与五年后薪资（饼图+表格）",
      "topic": "静态图",
      "type": "Pie + Table",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The chart below shows what Anthropology graduates from one university did after finishing their undergraduate degree course. The table shows the salaries of the anthropologists in work after five years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "静态混合图（饼图去向 + 表格五年后各部门薪资分布）：\n• 饼图（毕业去向）：Full-time work 52%，Part-time work 15%，Unemployed 12%，Full-time postgrad study 8%，Part-time work + postgrad study 5%，Not known 8%\n• 表格（5 年后薪资，按三类雇主）：\n  - Freelance consultants（自由顾问）：40% 赚 $100,000+，40% 赚 $75k–99,999，15% 赚 $50k–74,999，仅 5% 赚 $25k–49,999\n  - Government sector（政府部门）：50% 赚 $100,000+，30% 赚 $75k–99,999，15% 赚 $50k–74,999，5% 赚 $25k–49,999\n  - Private companies（私企）：30% 赚 $100,000+，25% 赚 $75k–99,999，35% 赚 $50k–74,999，10% 赚 $25k–49,999",
      "keyData": "Pie: Full-time 52%, Part-time 15%, Unemployed 12%, FT Study 8%, PT+Study 5%, Unknown 8% | Salary >=$100k: Govt 50%, Freelance 40%, Private 30%",
      "logicChain": [
        "Intro：分别交代饼图（毕业去向）和表格（5 年后三类行业薪资区间）",
        "Overview：过半毕业生直接全职工作（52%）；5 年后政府部门与自由顾问高薪占比远高于私企",
        "Body 1（饼图去向分组）：全职 52% 占绝对主导；其次兼职 15% 与失业 12%；继续读研（全职 8% + 兼职读研 5%）及去向未知 8% 占比较小",
        "Body 2（表格薪资对比）：政府（50% 超 10 万，80% 超 7.5 万）与自由顾问（40% 超 10 万，80% 超 7.5 万）收入结构几乎一致且最丰厚；私企收入最低（仅 30% 超 10 万，45% 低于 7.5 万）"
      ],
      "targetCollocations": [
        "accounted for just over half of",
        "a combined total of",
        "earned the highest salaries",
        "in stark contrast to"
      ],
      "suggestedExamples": [],
      "modelEssay": "The pie chart illustrates the immediate post-graduation destinations of Anthropology graduates from a university, while the table compares their salaries five years later across three employment sectors.\n\nOverall, slightly over half of graduates entered full-time employment immediately. Five years after graduation, anthropologists working in the government sector and as freelance consultants earned noticeably higher salaries than those employed by private companies.\n\nAccording to the pie chart, full-time employment was the largest category at 52%, followed by part-time work at 15% and unemployment at 12%. A smaller proportion pursued further education, with 8% entering full-time postgraduate study and 5% combining part-time work with study, while the destinations of 8% were unknown.\n\nLooking at the salary table, government employees and freelance consultants enjoyed a nearly identical distribution, with 80% in both groups earning $75,000 or more; notably, half of government workers and 40% of freelancers earned over $100,000. By contrast, private company employees received lower pay overall, as only 30% reached the top bracket and 45% earned under $75,000."
    },
    {
      "id": "t1-proc-1",
      "task": "Task 1",
      "source": "剑 16 Test 2",
      "title": "甘蔗制糖 7 步工业工艺",
      "topic": "流程图",
      "type": "Process",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The diagram below shows the manufacturing process for making sugar from sugar cane. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "工业线性流程图（全篇用一般现在时被动语态 is/are + done，按 7 步完整汇报）：\n1. Growing：甘蔗田间生长 12–18 个月直至成熟\n2. Harvesting：人工（手工工具）或机械（大型收割机）收割\n3. Crushing：送入压榨机（crusher）压榨提取原汁（juice）\n4. Purifying：通过石灰石过滤器（limestone filter）过滤提纯\n5. Evaporating：在蒸发器（evaporator）中加热蒸发成浓缩糖浆（syrup）\n6. Centrifuging：放入离心机（centrifuge）高速旋转分离糖晶体与液体\n7. Drying & Cooling：干燥并冷却得到成品糖",
      "keyData": "7 Stages: 1.Grow(12-18 months) → 2.Harvest(manually/mechanically) → 3.Crush(extract juice) → 4.Purify(limestone filter) → 5.Evaporate(heat→syrup) → 6.Centrifuge(separate sugar crystals) → 7.Dry & cool",
      "logicChain": [
        "Intro：改写甘蔗制糖七阶段工业生产流程（by which sugar is manufactured...）",
        "Overview：线性流程共七步，分为两大阶段——农田种植收割（1–2步）+ 工厂机械化学加工提纯（3–7步）",
        "Body 1（1–3 步）：生长 12–18 月成熟 → 人工或机械收割 → 送入压榨机提取原汁",
        "Body 2（4–7 步）：石灰石过滤提纯 → 蒸发器加热变浓糖浆 → 离心机高速旋转分离晶体 → 干燥冷却出成品"
      ],
      "targetCollocations": [
        "consists of seven linear stages",
        "is harvested either manually or mechanically",
        "is purified by passing through a limestone filter",
        "is heated in an evaporator"
      ],
      "suggestedExamples": [],
      "modelEssay": "The diagram illustrates the seven-stage industrial process by which sugar is manufactured from sugar cane.\n\nOverall, this is a linear process consisting of two main phases: agricultural cultivation and harvesting on farms, followed by mechanical and chemical processing in a factory to produce refined sugar.\n\nInitially, sugar cane is grown in fields for between 12 and 18 months until it reaches full maturity. Once mature, the crops are harvested in one of two ways: either manually by farmers using hand tools, or mechanically by specialized harvesting machines. Following harvesting, the canes are fed into a crushing machine, where they are pressed to extract raw sugar cane juice.\n\nIn the factory processing phase, the extracted juice is first purified by passing through a limestone filter. Subsequently, the cleaned liquid is heated in an evaporator, turning it into a concentrated syrup. This syrup is then placed in a centrifuge, which spins rapidly to separate sugar crystals from the liquid. Finally, the crystals are dried and cooled to produce ready-to-use sugar."
    },
    {
      "id": "t1-proc-2",
      "task": "Task 1",
      "source": "剑 15 Test 3",
      "title": "方便面 8 步工厂生产流水线",
      "topic": "流程图",
      "type": "Process",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The diagram below shows how instant noodles are manufactured. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "工业线性流程图（8 个阶段，一般现在时被动语态）：\n1. Storage silos：面粉储存在料仓并由卡车送入厂区\n2. Mixer：面粉与水、食用油（water and oil）在搅拌机混合成面团\n3. Rollers：经滚轴压延成面片（dough sheets）\n4. Dough strips & Noodle discs：切条机切成长条后再压制成圆形面饼（noodles discs）\n5. Cooking in oil & Drying：油炸烹熟（cooked in oil）后烘干（dried）\n6. Cups + Vegetables & Spices：放入纸杯中，加入脱水蔬菜与调料（vegetables and spices）\n7. Labelling & Sealing：贴标并封口（labelled and sealed）完成包装出厂",
      "keyData": "8 Stages: 1.Flour storage silos → 2.Mix flour+water+oil → 3.Rollers→dough sheets → 4.Cut strips & form discs → 5.Cook in oil & dry → 6.Put in cups + veg/spices → 7.Label & seal",
      "logicChain": [
        "Intro：改写方便面八阶段自动化生产工艺（how instant noodles are produced）",
        "Overview：共八步线性工业流程，始于原料储运混合，中间经压片切饼油炸烘干，终于入杯配料封口打包",
        "Body 1（1–5 步，面饼成型）：料仓供面粉 → 混合水油 → 滚轴压片切条成型面饼 → 油炸后烘干",
        "Body 2（6–8 步，成品包装）：放入纸杯并加蔬菜调料包 → 最后封口贴标签出厂"
      ],
      "targetCollocations": [
        "begins with... and ends with...",
        "is combined with water and oil in a mixer",
        "passed through rollers to form",
        "are subsequently labelled and sealed"
      ],
      "suggestedExamples": [],
      "modelEssay": "The diagram illustrates the eight-stage industrial process used to manufacture instant noodles.\n\nOverall, this linear production line consists of two main stages: preparing and cooking the noodle discs from raw flour, followed by placing them into cups with seasonings for final packaging.\n\nInitially, flour is delivered to storage silos and then transferred into a mixer, where it is combined with water and oil to create dough. Next, the dough passes through a series of rollers to form flat sheets. These sheets are cut into long strips and then shaped into circular noodle discs. In the following two stages, the discs are cooked in oil and thoroughly dried.\n\nDuring the packaging phase, the dried noodle discs are placed inside individual cups, together with dried vegetables and spices. Finally, the filled cups are labelled and sealed, completing the manufacturing process."
    },
    {
      "id": "t1-map-1",
      "task": "Task 1",
      "source": "剑 17 Test 1",
      "title": "Norbiton 工业区现状与未来规划",
      "topic": "地图",
      "type": "Map",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The maps below show an industrial area in the town of Norbiton, and planned future development of the site. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "现状 vs. 未来规划地图（注意现状一般现在时，规划 will be / is planned to be + 过去分词；禁 there will have）：\n• 现状：东西向主路 + 中央大环岛，周围全是工厂；北部有河流，河北岸是大片农田。\n• 未来规划：拆除所有工厂彻底转型住宅区；保留主环岛与东西主路，南侧新增小环岛；向西北和正北延出新路并跨河建新桥，占用河北部分农田建房（极东农田保留）；主环岛旁增设商店与医疗中心，最东端新建学校与大型游乐场。",
      "keyData": "Present: E-W road, central roundabout + factories, river + farmland in north | Future: factories demolished→housing+shops+medical centre; new S mini-roundabout; NW & N roads + bridge over river; E end school+playground",
      "logicChain": [
        "Intro：对比 Norbiton 工业区当前布局与未来改造规划",
        "Overview：彻底去工业化变为住宅社区——全部工厂拆除，新建住房、商业医疗教育配套及跨河路网",
        "Body 1（路网与北部区域）：中央环岛与东西主干道保留，南加小环岛；向西北/北延出新路并跨河建新桥，占用河北部分农田建房（极东农田保留）",
        "Body 2（中部与东部功能重构）：环岛周围工厂全清，旁建商店与医疗中心，住宅沿新旧道路排布；最东端新建学校与游乐场"
      ],
      "targetCollocations": [
        "undergo a complete transformation from... into...",
        "be demolished to make way for",
        "branch off to the northwest",
        "at the eastern end of the site"
      ],
      "suggestedExamples": [],
      "modelEssay": "The two maps compare the current layout of an industrial zone in the town of Norbiton with plans for its future redevelopment.\n\nOverall, the site is planned to undergo a complete transformation from an industrial area into a residential neighborhood. All existing factories will be demolished to make way for housing, community facilities, and an expanded road network.\n\nRegarding transport and the northern area, the central roundabout and main east-west road will remain, while a smaller roundabout will be added to the south. New roads are planned to branch off to the northwest and north, with a bridge constructed over the river to connect the site to the northern bank. Consequently, part of the farmland north of the river will be converted into housing, although the farmland to the far east will stay untouched.\n\nIn the central and eastern sections, every factory surrounding the roundabout will be cleared. Shops and a medical centre will be built near the central roundabout, and residential blocks will line the new and existing roads. Finally, a school and a large playground are scheduled to be constructed at the eastern end of the town."
    },
    {
      "id": "t1-map-2",
      "task": "Task 1",
      "source": "剑 16 Test 3",
      "title": "西南机场现状与明年扩建规划",
      "topic": "地图",
      "type": "Map",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The plans below show the site of an airport now and how it will look after redevelopment next year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "现状 vs. 明年规划机场平面图（一般现在时 vs 将来被动语态）：\n• 现状：安检/护照检查区北侧是一个较小的长方形候机区，仅有 8 个登机口（Gates 1–8）和 1 条步道（walkway）；下方主航站楼左右分别为出发/到达大厅，仅设 1 个咖啡馆，无行李寄存/ATM/租车服务。\n• 明年规划：安检与护照检查及出发/到达区位置基本保留，但出发区新增行李寄存（bag drop），到达区新增咖啡馆、ATM 和租车服务（car hire）；顶部候机廊向东西两侧大幅扩建为 Y 字形，登机口由 8 个翻倍增至 18 个，原步行道升级为轻轨（sky train）且东侧同步增建新商店。",
      "keyData": "Now: 8 gates, walkway, 1 cafe in arrivals/departures, no sky train | Next year: 18 gates (Y-shaped extension), sky train replacing walkway, new bag drop (departures), new cafe + ATM + car hire (arrivals), new shops",
      "logicChain": [
        "Intro：对比西南机场当前内部布局与明年扩建计划",
        "Overview：核心安检与出入境大厅保留，但旅客设施全面扩容——登机口翻倍至 18 个、步行道升级为轻轨并新增零售与租车配套",
        "Body 1（登机区与交通升级）：北侧候机廊扩展为 Y 形，登机口由 8 增至 18；中央长廊用轻轨替代步行道，东侧增加商店",
        "Body 2（出发与到达大厅功能完善）：出发大厅加行李托运区（bag drop），原咖啡馆调位；到达大厅增设新咖啡馆、ATM 与租车柜台"
      ],
      "targetCollocations": [
        "more than double in capacity",
        "be replaced by a sky train",
        "new facilities such as",
        "remain in their current positions"
      ],
      "suggestedExamples": [],
      "modelEssay": "The two plans compare the current layout of Southwest Airport with its proposed design following next year's redevelopment.\n\nOverall, the airport is set to expand substantially in capacity and passenger amenities. While the core security and passport control areas will remain unchanged, the number of departure gates will more than double, a sky train will replace the existing walkway, and several commercial services will be added.\n\nIn the northern boarding section, the single rectangular concourse will be extended into a much larger Y-shaped terminal, increasing the number of gates from 8 to 18. Additionally, the central walkway connecting passport control to the gates will be replaced by a sky train, and new shops will be constructed on the eastern side of the concourse.\n\nIn the southern main building, departures and arrivals will stay in their current locations, but both areas will gain upgraded amenities. Specifically, a bag drop area will be introduced in the departures hall alongside a relocated cafe, while the arrivals hall will add a new cafe, an ATM, and a car hire counter."
    },
    {
      "id": "t1-mix-1",
      "task": "Task 1",
      "source": "剑 18 Test 1",
      "title": "亚洲四国城市人口占比（1970–2040 含预测）",
      "topic": "多线/趋势预测",
      "type": "Line (Past + Future)",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The graph below shows the percentage of the population living in urban areas in four Asian countries between 1970 and 2020, with predictions for 2030 and 2040. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "过去+未来预测四线图（1970–2020 过去时；2030–2040 用 is projected / predicted / expected to！）：\n• 马来西亚 Malaysia：1970 年 30% → 一路跃升，2020 年约 77%，预计 2040 年超 80%（全期最高）\n• 菲律宾 Philippines：1970 年最高约 31% → 1990 年冲近 50% 后略回落，2020 年 ~47%，预计 2040 年升至 ~56%\n• 泰国 Thailand：1970 年 19% → 2000 年前缓升到 ~31%，随后加速至 2020 年 ~51%，预计 2040 年达 ~56%（追平菲律宾）\n• 印度尼西亚 Indonesia：1970 年最低 ~12% → 持续稳定攀升至 2020 年 ~57%，反超泰菲，预计 2040 年达 ~62%",
      "keyData": "1970→2020→2040(proj): Malaysia 30%→77%→83% | Indonesia 12%→57%→62% | Thailand 19%→51%→56% | Philippines 31%→47%→56%",
      "logicChain": [
        "Intro：交代菲律宾、马来西亚、泰国、印尼四国 1970–2040（含预测）城市人口占比变化",
        "Overview：四国城市化率总体均显著攀升，其中马来西亚始终领跑并保持第一，印尼增速最惊人从垫底反超至第二",
        "Body 1（高占比与逆袭组：Malaysia + Indonesia）：注意过去用过去时、2030–2040 用 projected to reach...",
        "Body 2（波动与并列组：Philippines + Thailand）：菲律宾 1990 冲高近 50% 后微降再缓升；泰国 2000 后提速并于 2040 预计追平菲律宾（~56%）"
      ],
      "targetCollocations": [
        "is projected to reach",
        "experienced the steepest rise",
        "overtaking both",
        "by the end of the forecast period"
      ],
      "suggestedExamples": [],
      "modelEssay": "The line graph compares the proportion of urban residents in four Asian countries—the Philippines, Malaysia, Thailand, and Indonesia—from 1970 to 2020, along with projections through 2040.\n\nOverall, all four nations experienced substantial urbanization over the period and are expected to become even more urbanized by 2040. Malaysia is projected to maintain the highest urban share, while Indonesia recorded the sharpest rise from the lowest starting point.\n\nIn 1970, Malaysia and the Philippines began at similar levels of roughly 30% and 31% respectively. However, Malaysia climbed rapidly to around 77% by 2020 and is forecast to exceed 80% in 2040. Indonesia started lowest at just 12% in 1970, yet surged steadily to approximately 57% in 2020—overtaking both Thailand and the Philippines—and is projected to reach roughly 62% by 2040.\n\nMeanwhile, the Philippines rose steeply to nearly 50% by 1990 before dipping slightly to around 47% in 2020; it is predicted to recover to about 56% in 2040. Thailand grew modestly from 19% in 1970 to roughly 31% in 2000, before accelerating to 51% in 2020 and matching the Philippines' projected level of around 56% by 2040."
    },
    {
      "id": "t1-mix-2",
      "task": "Task 1",
      "source": "剑 17 Test 4",
      "title": "某国新开与倒闭店铺数量对比（2011–2018）",
      "topic": "多线/趋势预测",
      "type": "Line Graph (Volatile)",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The graph below shows the number of shops that closed and the number of new shops that opened in one country between 2011 and 2018. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "剧烈波动双折线图（2011–2018 某国开店数 vs 关店数，注意捕捉谷底/峰值与交叉点！）：\n• 新开店铺 Openings：2011 年 8,500 家（峰值）→ 2012 年暴跌至 4,000 → 2014 年反弹回 6,200 → 2015–2017 年在 4,000 附近平稳 → 2018 年跌至全期最低 3,000 家\n• 倒闭店铺 Closures：2011 年约 6,400 家 → 2012–2013 年升至 ~7,100 峰值 → 2015 年骤降至最低谷 650 家（远低于开店数！）→ 2016 年反弹至 5,100 并再度反超开店数，2018 年稳在 ~5,100 家",
      "keyData": "Openings: 8500(2011)→4000(2012)→6200(2014)→4000(2015-17)→3000(2018) | Closures: 6400(2011)→7100(2013)→650(2015谷底)→5100(2016-18反超)",
      "logicChain": [
        "Intro：改写 2011–2018 某国新开与关闭店铺年度数量变化",
        "Overview：两者整体均较 2011 年下降且呈现剧烈波动；除 2011 及 2014–2015 年外，多数年份关店数多于开店数",
        "Body 1（Openings 线）：2011 年 8,500 最高 → 次年腰斩至 4,000 → 2014 反弹至 6,200 后回落并稳于 4,000 → 2018 降至最低 3,000",
        "Body 2（Closures 线）：2011 年 6,400 升至 2013 峰值约 7,100 → 2015 年断崖跌至极低谷 650 → 2016 年飙回 5,100（重新超越开店数）并维持至 2018"
      ],
      "targetCollocations": [
        "fluctuated markedly",
        "plunged dramatically to a trough of",
        "rebounded sharply to",
        "outnumbered shop openings"
      ],
      "suggestedExamples": [],
      "modelEssay": "The line graph compares the annual number of retail shop openings and closures in a particular country between 2011 and 2018.\n\nOverall, both figures declined over the eight-year period despite marked fluctuations. Shop closures outnumbered openings in most years, with the notable exceptions of 2011 and 2014–2015.\n\nNew shop openings started at their highest level of approximately 8,500 in 2011 before plummeting by more than half to 4,000 in 2012. They then recovered to around 6,200 in 2014, remained steady at roughly 4,000 between 2015 and 2017, and finally dropped to a period low of 3,000 in 2018.\n\nShop closures followed an even more volatile pattern. Starting at roughly 6,400 in 2011, closures climbed to a peak of just over 7,000 in 2013. In 2015, however, closures plunged dramatically to a trough of only around 650. The figure rebounded sharply to roughly 5,100 in 2016, overtaking openings once again, and stayed close to that level through 2018."
    },
    {
      "id": "t2-env-4",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "廉价航空流行与征收航空碳税（同意与否）",
      "topic": "环境与交通",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Cheap air travel has become increasingly popular, allowing more people to fly abroad. However, long-distance flights cause serious damage to the environment. Should flying be discouraged through higher taxes? To what extent do you agree or disagree?",
      "promptZh": "廉价航空越来越普及，让更多人得以出国旅行，但长途飞行对环境造成严重破坏。是否应该通过加税来限制乘飞机？你在多大程度上同意或不同意？",
      "keyData": "",
      "logicChain": [
        "Intro：廉价航空推动出行平民化但加剧碳排放 → 立场（部分同意对高频或短途替代航线适度征税并投入清洁航空，但不赞成一刀切让普通人飞不起）",
        "Body 1（加税环保价值）：航空业单位乘客碳足迹远高于高铁公交 → 机票税费可抑制非必要短途飞行、引导旅客改乘电气化铁路，税收直接补贴可持续航空燃料（SAF）研发",
        "Body 2（一刀切高税的弊端）：① 仅靠高额统一税最先剥夺中低收入家庭探亲旅游权，而富裕常旅客对涨价不敏感；② 削弱依赖旅游业的发展中地区经济 → 应采取阶梯里程税或高频飞行附加税 + 补贴绿色铁路",
        "Conclusion：用精准碳税结合绿色替代交通，比单纯涨价全面劝退更公平有效"
      ],
      "targetCollocations": [
        "carbon footprint",
        "budget airlines",
        "impose environmental taxes",
        "sustainable aviation fuel"
      ],
      "suggestedExamples": [
        "欧洲短途城市间大力发展高速电气化铁路，同时对一年多次长途飞行的常旅客征收累进碳税"
      ],
      "modelEssay": "The rapid expansion of budget airlines has made international travel affordable for millions of ordinary citizens, yet aviation remains one of the fastest-growing sources of greenhouse gas emissions. While I agree that moderate environmental taxes on air travel are justified, I disagree with raising fares so sharply that flying becomes a privilege reserved only for the wealthy.\n\nImposing a targeted tax on flights can meaningfully curb unnecessary emissions. Airplanes burn vast quantities of fossil fuel, producing a far higher carbon footprint per passenger than electric trains or buses. Higher ticket prices would discourage short-haul flights where rail alternatives already exist, encouraging travelers to switch to greener transport. Furthermore, governments could ring-fence aviation tax revenues to subsidize sustainable aviation fuels and low-carbon public transit networks.\n\nHowever, discouraging all air travel indiscriminately through steep taxes has serious social and economic drawbacks. Flat ticket surcharges disproportionately penalize low- and middle-income families visiting relatives abroad, while barely deterring affluent frequent flyers. Moreover, sudden drops in air tourism could harm developing destinations whose local jobs depend heavily on international visitors. A fairer solution is a progressive frequent-flyer levy that exempts occasional trips while taxing excessive annual flights.\n\nIn conclusion, taxing air travel is a reasonable tool to reflect its environmental cost and accelerate green innovation. Nevertheless, policies should target unnecessary short-haul routes and frequent flyers rather than pricing ordinary citizens out of international mobility."
    },
    {
      "id": "t2-env-5",
      "task": "Task 2",
      "source": "剑 19 Test 4",
      "title": "超市常年售卖全球进口食品的利弊",
      "topic": "环境与交通",
      "type": "Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In many countries nowadays, consumers can go to a supermarket and buy food produced all over the world. Do you think this is a positive or negative development?",
      "promptZh": "如今在许多国家，消费者走进超市就能买到世界各地生产的食品。你认为这是积极还是消极的发展？",
      "keyData": "",
      "logicChain": [
        "Intro：全球食品供应链让四季果蔬异国食材唾手可得 → 立场（虽丰富饮食并助力出口国经济，但长途冷链运输碳排与冲击本土农业使其负面代价需重视/利弊参半偏消极或审慎）",
        "Body 1（积极面）：① 打破季节与地理限制，提供多样营养（如冬季新鲜水果）；② 发展中国家农产品进入高价国际市场，增加农民收入",
        "Body 2（消极面）：① 洲际空运与海运冷链消耗大量燃料并产生塑料包装垃圾（food miles）；② 低价进口冲击本国中小农场生计，降低国家粮食自给安全",
        "Conclusion：消费便利与营养丰富不可否认，但长途碳排与本土农业脆弱性使其成为一把双刃剑，应鼓励本地当季消费"
      ],
      "targetCollocations": [
        "food miles",
        "year-round availability",
        "cold-chain transportation",
        "threaten local farmers' livelihoods"
      ],
      "suggestedExamples": [
        "冬季在温带超市买到跨半球空运来的热带水果，产生高昂冷链碳足迹并挤压当地温室种植户"
      ],
      "modelEssay": "Modern global supply chains allow shoppers in many nations to purchase fruit, meat, and packaged foods imported from across the globe throughout the year. While this trend enhances consumer choice and supports international trade, I believe its environmental and agricultural drawbacks make it a largely concerning development if left unchecked.\n\nAdmittedly, worldwide food availability brings clear benefits to both consumers and exporters. Shoppers enjoy greater dietary variety and year-round access to nutritious fresh produce regardless of local climate constraints. At the same time, agricultural producers in developing economies gain access to lucrative overseas markets, creating rural employment and boosting export revenues.\n\nNevertheless, the hidden costs of transporting food thousands of miles are substantial. Long-distance air and refrigerated sea freight consume enormous amounts of fossil fuels, significantly increasing carbon emissions and plastic packaging waste. Moreover, cheap imported goods often undercut domestic farmers, forcing small local producers out of business and making nations overly reliant on fragile international supply chains for basic nutrition.\n\nIn conclusion, although global supermarkets offer unmatched convenience and trade opportunities, heavy reliance on long-haul food imports harms the climate and weakens local food security. Encouraging consumers to prioritize seasonal, locally grown produce whenever possible would strike a healthier balance."
    },
    {
      "id": "t2-tech-4",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "人工智能是否会彻底改变工作的本质？",
      "topic": "科技与未来",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people believe that artificial intelligence will fundamentally change the nature of work. Others argue that its impact has been exaggerated. Discuss both views and give your own opinion.",
      "promptZh": "有人认为人工智能将从根本上改变工作的本质，另一些人认为其影响被夸大了。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：生成式 AI 与自动化走入职场 → 立场（AI 确实在重构常规岗位与人机协作方式，但人类创造力、伦理判断与共情短板也使完全替代论有所夸大）",
        "Body 1（彻底改变论）：不仅取代流水线蓝领，更接管基础编码、文案初稿、财务核对与翻译等白领重复脑力任务 → 职场核心从“记忆执行”转向“提示词工程、系统设计与跨模块把关”",
        "Body 2（被夸大论）：① 历史技术革命同样伴随新岗位诞生，且当前 AI 存在幻觉风险、缺少真实物理灵巧性与责任主体；② 护理、谈判、复杂工程决策仍高度依赖人类同理心与现场应变",
        "Conclusion：AI 不会消灭所有工作，但它正在把多数白领与技术工作重塑为“人类主导 + AI 提效”的新范式"
      ],
      "targetCollocations": [
        "generative artificial intelligence",
        "automate routine cognitive tasks",
        "human empathy and ethical judgment",
        "reshape skill requirements"
      ],
      "suggestedExamples": [
        "软件工程师用 AI 自动生成样板代码并做单元测试，从而将主要精力转向系统架构与边界排错"
      ],
      "modelEssay": "The rapid rise of generative artificial intelligence has sparked fierce debate over the future of employment. While some observers expect AI to transform virtually every profession, others contend that forecasts of workplace upheaval are overstated. In my view, AI is genuinely redefining how most jobs are performed, even though claims of mass human obsolescence are exaggerated.\n\nThere are compelling reasons to believe AI will fundamentally alter the nature of work. Unlike earlier waves of industrial machinery that mainly replaced physical labor, modern AI systems can draft legal summaries, generate software code, analyze medical scans, and handle customer queries within seconds. Consequently, routine cognitive work is shrinking rapidly, pushing workers away from manual drafting toward supervising AI tools, verifying outputs, and solving ambiguous problems.\n\nOn the other hand, skeptics rightly note that current predictions sometimes ignore practical limits. AI models still struggle with unpredictable real-world environments, physical dexterity, and genuine emotional empathy. Professions such as nursing, classroom teaching, skilled trades, and high-stakes leadership depend deeply on human trust and moral accountability—qualities algorithms cannot replicate. Historically, major technologies have reshaped tasks and created new industries rather than eliminating human labor altogether.\n\nIn conclusion, although AI is unlikely to render humans obsolete overnight, its impact is far from trivial. Rather than replacing workers entirely, AI is turning most careers into human-AI partnerships that reward adaptability, critical judgment, and complex problem-solving."
    },
    {
      "id": "t2-tech-5",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "政府应投巨资探索太空还是解决地球难题？",
      "topic": "科技与未来",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think governments should spend large amounts of money on space exploration, while others argue this money should be spent on solving pressing problems on Earth. Discuss both views and give your own opinion.",
      "promptZh": "有人认为政府应投入巨资进行太空探索，另一些人认为这笔钱应该用来解决地球上的紧迫问题。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：太空发射与深空探测预算争议 → 立场（地球民生与环保须占预算主体，但适度太空研发能直接反哺地球技术，并非零和博弈）",
        "Body 1（优先解决地球问题）：全球仍面临贫困、饮水短缺、医疗资源不足与气候灾害 → 纳税人资金应优先保障生存底线与基础教育医疗",
        "Body 2（太空投入的现实回馈）：卫星通信与气象观测直接服务防灾减灾与精准农业；航天材料与芯片小型化衍生民用 GPS、净水与太阳能技术 → 但应通过国际合作分摊成本而非盲目烧钱竞赛",
        "Conclusion：民生投入应居首位，同时保留理性的太空科研比例以换取长期技术外溢"
      ],
      "targetCollocations": [
        "space exploration",
        "pressing terrestrial challenges",
        "technological spin-offs",
        "allocate public budgets wisely"
      ],
      "suggestedExamples": [
        "气象卫星提前预警台风洪水挽救地面生命，太空耐高温材料与传感器衍生民用科技"
      ],
      "modelEssay": "Whether governments should invest billions in space exploration while millions on Earth still face poverty and climate threats is a recurring moral and economic debate. While solving urgent domestic problems must remain the top priority, I believe modest, well-targeted spending on space research delivers indispensable benefits back to Earth.\n\nCritics of heavy space budgets make a powerful humanitarian case. Around the world, communities urgently need clean drinking water, affordable healthcare, modern classrooms, and climate adaptation infrastructure. When national budgets are tight, diverting vast sums toward distant lunar bases or Mars probes can appear detached from taxpayers' everyday struggles. From this perspective, governments have a primary duty to guarantee basic living standards before funding ambitious cosmic missions.\n\nHowever, viewing space research and terrestrial welfare as mutually exclusive overlooks how closely they are connected. Orbital satellites provide global GPS navigation, climate-change monitoring, early storm warnings, and rural internet access—technologies that directly save lives and boost agricultural yields on Earth. Moreover, aerospace engineering frequently generates valuable technological spin-offs, from water-purification systems to lightweight solar panels and medical imaging sensors.\n\nIn conclusion, addressing poverty, healthcare, and climate change should receive the lion's share of public funding. Nevertheless, maintaining steady international investment in space science is wise, provided governments focus on satellite infrastructure and cost-sharing partnerships that tangibly improve life on Earth."
    },
    {
      "id": "t2-edu-4",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "越来越多学生上大学及升学竞争的原因与利弊",
      "topic": "教育与成长",
      "type": "Report + Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Nowadays, more and more people want to study at university, and the number of university places has increased to meet this demand. Why is this happening? Is this a positive or negative development?",
      "promptZh": "如今越来越多人想上大学，大学招生名额也随之增加。为什么会出现这种现象？这是积极还是消极趋势？",
      "keyData": "",
      "logicChain": [
        "Intro：高等教育普及与扩招现象 → 剖析产业升级与文凭门槛动因，并评价总体利大于弊但伴随学历贬值隐患",
        "Body 1（原因段）：① 知识经济下企业招聘普遍将本科学历作为基础门槛；② 家庭收入提高与助学贷款让更多普通家庭负担得起高等教育",
        "Body 2（正负评价）：① 积极：提升国民整体科学素养、公民理性与高端产业人才供给；② 消极：学位泛滥导致青年求职内卷、部分学生背负学贷却从事低技能工作，而技工蓝领反遭轻视出现缺口",
        "Conclusion：普及高等教育提升社会素质是进步，但须同步壮大高质量职业技术教育避免盲目唯学历论"
      ],
      "targetCollocations": [
        "expansion of higher education",
        "minimum entry requirement",
        "degree inflation",
        "vocational and technical training"
      ],
      "suggestedExamples": [
        "本科学历泛滥使部分文科毕业生竞争普通行政岗，而高级数控技工和电工反而高薪难求"
      ],
      "modelEssay": "In many countries, pursuing a university degree has shifted from an elite privilege to a mainstream expectation, prompting universities to expand enrollment significantly. This trend is driven by modern labor-market demands and rising household aspirations, and while it widens opportunity, it also creates credential inflation that needs balancing.\n\nTwo main factors explain the surging demand for university places. First, as economies move away from manual farming and simple assembly toward technology, finance, and services, employers increasingly treat a bachelor's degree as a baseline screening requirement. Second, higher family incomes, government student loans, and the social prestige attached to academic credentials encourage more young people to seek degrees.\n\nOverall, wider access to higher education brings substantial social benefits alongside clear structural drawbacks. On the positive side, a better-educated population drives scientific innovation, civic awareness, and higher national productivity. However, rapid university expansion can also cause degree inflation, leaving graduates burdened with student debt while competing fiercely for entry-level jobs that once required only high-school diplomas. Simultaneously, practical vocational trades such as electricians and industrial technicians suffer talent shortages.\n\nIn conclusion, growing university participation stems from economic modernization and rising career expectations. It is largely positive for elevating general knowledge, provided governments also invest heavily in respected vocational pathways so students are not pressured into academic degrees unnecessarily."
    },
    {
      "id": "t2-edu-5",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "小组学习 vs 独立自学哪种更有效？",
      "topic": "教育与成长",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that it is more effective for students to study in a group, while others believe that they should study alone. Discuss both views and give your own opinion.",
      "promptZh": "有人认为学生小组学习更有效率，另一些人认为应该独立学习。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：学习方式之争（协作讨论 vs 独处专注）→ 立场（两者适用不同学习阶段：概念吸收与刷题须独立沉淀，难题攻关与项目制靠小组碰撞最有效）",
        "Body 1（小组学习优势）：同学间互相讲解是检验理解的最佳方式 → 暴露盲区、碰撞多元解题视角并锻炼沟通协作，适合工科设计或案例研讨",
        "Body 2（独立学习优势）：① 自由掌控节奏，避免被同伴闲聊打断或出现“搭便车”低效；② 高密度记忆（如背单词、推导复杂数学公式与模拟考写作）只能在安静独处中完成",
        "Conclusion：先独立预习打底，再小组研讨拔高，才是效率最高的学习闭环"
      ],
      "targetCollocations": [
        "peer-to-peer discussion",
        "minimize external distractions",
        "study at one's own pace",
        "reinforce deep understanding"
      ],
      "suggestedExamples": [
        "备考雅思写作或数学推导需要独自安静计时思考，而机器人课程项目则靠小组分工调试提速"
      ],
      "modelEssay": "Students and educators frequently debate whether learning in a group produces better academic results than studying independently. While collaborative study sparks fresh ideas and keeps learners motivated, solitary study allows deeper concentration. In my opinion, the most effective approach combines independent preparation with targeted group discussion.\n\nSupporters of group study highlight its intellectual and motivational benefits. Explaining a complex concept to peers forces students to organize their thoughts clearly and immediately exposes gaps in their understanding. Moreover, group sessions expose learners to alternative problem-solving methods and build teamwork skills essential in university engineering projects or business case studies. Having regular study partners can also curb procrastination.\n\nConversely, studying alone is indispensable for deep focus and individualized pacing. Group meetings can easily drift into casual socializing or progress at the speed of the slowest participant. When students need to memorize vocabulary, work through dense mathematical proofs, or practice timed exam essays, uninterrupted quiet is essential so they can spend extra time precisely on their personal weak spots.\n\nIn conclusion, neither method is universally superior on its own. Students achieve the highest efficiency when they first master core materials independently at their own pace, and then meet in small groups to test ideas, debate difficult questions, and learn from peers."
    },
    {
      "id": "t2-work-4",
      "task": "Task 2",
      "source": "剑 19 Test 3",
      "title": "每个人都应该为未来存钱（含年轻人）吗？",
      "topic": "职场与职业",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "It is important for everyone, including young people, to save money for their future. To what extent do you agree or disagree with this statement?",
      "promptZh": "对所有人（包括年轻人）来说，为未来存钱都很重要。你在多大程度上同意或不同意？",
      "keyData": "",
      "logicChain": [
        "Intro：提前储蓄 vs 及时行乐/投资自我争议 → 立场（高度同意建立应急储蓄与长期理财习惯，同时提醒年轻人不应为了死存钱而放弃高回报技能学习）",
        "Body 1（必须存钱核心理由）：① 应对失业、突发疾病等生活冲击的金融安全垫（emergency fund），避免陷入高息消费贷；② 早期复利效应显著且人口老龄化下未来养老压力大",
        "Body 2（青年阶段适度平衡）：年轻人起薪较低，若极度压缩开支可能错失考证、留学或健康投入 → 关键是养成固定比例储蓄习惯（如每月存 15–20%），兼顾应急安全与自我增值",
        "Conclusion：尽早存钱建立抗风险底线至关重要，但宜在储蓄安全垫与个人成长投资间保持平衡"
      ],
      "targetCollocations": [
        "financial safety net",
        "unexpected emergencies",
        "cultivate sound saving habits",
        "invest in personal development"
      ],
      "suggestedExamples": [
        "毕业初入职场先存下 3–6 个月生活费作为应急底线，避免突发辞职或生病时被迫借网贷"
      ],
      "modelEssay": "In an era of easy digital credit and consumer advertising, people hold contrasting views on personal saving, especially during young adulthood. I strongly agree that everyone—including young people—should set money aside for the future, although early-career savers should balance saving with investing in their own skills.\n\nBuilding regular savings early provides crucial financial security and long-term freedom. Unexpected emergencies, such as sudden job loss, family illness, or urgent home repairs, can strike at any age. Without an emergency fund, young adults are easily trapped in high-interest credit card debt. Moreover, starting to save in one's twenties allows compound returns to grow steadily over decades, easing pressure on future retirement as populations age and state pensions face strain.\n\nAt the same time, young people earn relatively modest entry-level salaries and should not become overly frugal at the expense of long-term growth. Spending wisely on professional certifications, language exams, health insurance, or relocation for a stronger career opportunity often yields far greater lifetime income than keeping every penny idle in a low-interest account. Setting aside a realistic fixed share—such as 15% of monthly income—builds discipline without harming personal development.\n\nIn conclusion, saving for the future is essential at every stage of life to guard against uncertainty and secure independence. For young adults, establishing consistent saving habits alongside smart self-investment offers the strongest foundation."
    },
    {
      "id": "t2-work-5",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "终身服务一家公司 vs 频繁换工作与换职业",
      "topic": "职场与职业",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that staying in the same job for life is the best approach, while others believe it is better to change jobs or careers several times. Discuss both views and give your own opinion.",
      "promptZh": "有人认为一辈子干同一份工作最好，另一些人认为多次换工作或转行更好。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：职业稳定性与流动性之争 → 立场（在技术快速迭代的当代，有规划地适当跳槽比墨守终身单一岗位更具成长性与抗风险力）",
        "Body 1（终身一岗优势）：深耕垂直领域积累极高专业深度与人脉信任 → 享受资深资历、稳定福利与更低的适应焦虑，适合医生、科研或传统精密制造等重经验行业",
        "Body 2（适度换岗优势）：① 接触不同企业架构与技术栈，打破单一公司视角局限并往往获得更快涨薪；② 行业周期变革下具备跨领域迁移能力不易被单一公司裁员击垮（前提是避免盲目频繁跳槽造成履历碎片化）",
        "Conclusion：终身固定单一工作在当代风险渐增，结合核心专长每几年稳健跃迁一次最为理想"
      ],
      "targetCollocations": [
        "job security and stability",
        "broaden professional horizons",
        "transferable skills",
        "adapt to industry shifts"
      ],
      "suggestedExamples": [
        "年轻硬件/AI 工程师先后经历创业公司敏捷研发与大厂标准化量产流程后，综合工程视野更完整"
      ],
      "modelEssay": "Attitudes toward career longevity have shifted dramatically over recent decades. While older generations often valued staying with a single employer until retirement, younger professionals increasingly change jobs or even entire industries several times. In my opinion, although deep loyalty offers stability in select fields, strategic job mobility is generally more advantageous in today's fast-changing economy.\n\nRemaining in one job or organization has undeniable merits. Long-term employees build deep institutional knowledge, earn strong trust from colleagues, and climb internal promotion ladders with predictable pay and pension benefits. In specialized professions like medicine, academic research, or precision engineering, years of uninterrupted focus in one environment allow workers to master intricate skills without the stress of constantly proving themselves to new managers.\n\nNevertheless, changing roles several times provides crucial growth and resilience. Moving across different companies exposes professionals to diverse workflows, modern technologies, and broader networks, often accelerating salary progression faster than staying put. Equally important, industries today undergo rapid technological disruption; workers who develop transferable skills across multiple roles are far better protected if a single employer downsizes or becomes obsolete—provided they avoid hopping jobs too frequently without building real achievements.\n\nIn conclusion, while lifelong employment still suits stable, specialized institutions, thoughtful career changes better equip modern workers to grow continuously and stay competitive amid rapid economic change."
    },
    {
      "id": "t2-soc-4",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "越来越多城市年轻人选择独居（原因 + 利弊）",
      "topic": "社会与城市",
      "type": "Report + Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "In many cities, an increasing number of people are choosing to live alone. Why is this happening? Do you think this is a positive or negative development?",
      "promptZh": "在许多城市，越来越多人选择独自居住。原因是什么？这是积极还是消极趋势？",
      "keyData": "",
      "logicChain": [
        "Intro：单身独居户比例上升现象 → 说明经济独立与婚恋推迟动因，并判断既代表个人自主提升，也带来孤独与住房资源消耗压力",
        "Body 1（原因段）：① 经济与教育水平提升（尤其女性与职场青年实现财务独立，不必依赖同居分担生活）；② 跨城就业频繁、晚婚观念与重视私人空间",
        "Body 2（利弊评价）：① 积极：充分享有自主作息与隐私、少受家庭磨合摩擦；② 消极：缺乏突发疾病照应与日常情感支持，城市单身公寓需求推高房租与人均水电能耗",
        "Conclusion：独居反映现代经济自由，但需依靠更活跃的社区社交空间缓解城市孤独"
      ],
      "targetCollocations": [
        "financial independence",
        "personal privacy and autonomy",
        "social isolation and loneliness",
        "higher per-capita housing costs"
      ],
      "suggestedExamples": [
        "外地来大城市工作的年轻工程师租住一居室享有安静学习空间，但生病或加班晚归时更容易感到孤立"
      ],
      "modelEssay": "Across major cities worldwide, single-person households have become increasingly common. This shift reflects greater personal financial independence and changing social norms, and while it empowers individual freedom, it carries notable emotional and resource costs.\n\nTwo key factors explain why more urban residents live alone. First, expanded higher education and broader career opportunities—particularly for women—mean many young adults can now afford rent and daily expenses independently without relying on family or marriage for financial stability. Second, high job mobility and delayed marriage encourage professionals who relocate to new cities to prioritize flexible, private living arrangements.\n\nWhether this development is positive or negative depends on weighing personal autonomy against social cohesion. On the positive side, living alone offers complete control over daily routines, quiet space for remote work or self-study, and freedom from domestic conflicts. On the negative side, solo residents face greater risks of loneliness and mental health strain, and lack immediate help during sudden illness or emergencies. At a citywide level, more single-person apartments also raise housing demand, driving up rents and per-capita energy consumption.\n\nIn conclusion, the rise of solo urban living is a natural consequence of economic independence and shifting lifestyles. Although it grants valuable personal freedom, cities and communities must foster accessible social spaces to prevent isolation."
    },
    {
      "id": "t2-soc-5",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "城市空地应种树建公园还是优先建住房？",
      "topic": "社会与城市",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that open spaces in cities should be used to build more housing, while others believe they should be kept as green spaces with trees and parks. Discuss both views and give your own opinion.",
      "promptZh": "有人认为城市空地应该用来建造更多住房，另一些人认为应该保留作种树和公园等绿地。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：城市稀缺土地“建房 vs 留绿”之争 → 立场（缓解居住危机固然重要，但保留绿地公园关乎宜居底线，可通过旧区加高立体开发取代吞并公园）",
        "Body 1（支持建房）：高密度大城市人口涌入导致房源紧缺、房租飙升 → 开发空地建公寓直接增加供应、平抑房价并缩短员工通勤距离",
        "Body 2（支持保留绿地）：① 树木植被吸收尾气、缓解城市热岛效应与暴雨内涝；② 公园是免费公共健康场所（跑步、亲子、减压）→ 一旦硬化建房将不可逆丧失生态韧性，住房应优先靠改造闲置厂区与适度高层化解决",
        "Conclusion：城市不能为了短期住宅数量牺牲长期生态与居民身心健康，应守住绿地底线并优化存量用地"
      ],
      "targetCollocations": [
        "alleviate housing shortages",
        "urban heat island effect",
        "public recreational spaces",
        "sustainable urban planning"
      ],
      "suggestedExamples": [
        "夏季水泥密集区地面温度远高于林荫公园，保留街头绿地同时将老旧低矮工业仓改建为高层住宅"
      ],
      "modelEssay": "As urban populations continue to swell, city planners face tough decisions over how to use scarce open land. While some argue that available plots should be developed into much-needed housing, others insist on preserving them for trees and public parks. In my view, protecting urban green spaces is vital for long-term livability, and housing needs should instead be met by redeveloping underused industrial sites.\n\nAdvocates for building housing point to the severe affordability crisis gripping many cities. Rapid population growth has driven up rents and pushed low- and middle-income workers into distant suburbs with exhausting commutes. Converting empty urban land into apartment blocks directly increases housing supply, cools inflated property prices, and enables workers to live closer to jobs, schools, and public transit.\n\nOn the other hand, sacrificing green spaces carries irreversible environmental and public-health consequences. Trees filter air pollutants, absorb stormwater to reduce flooding, and significantly cool neighborhoods suffering from the urban heat island effect. Equally importantly, parks provide free, accessible spaces where residents of all incomes can exercise, relax, and socialize, reducing chronic stress and cardiovascular disease. Once paved over, these ecological benefits are nearly impossible to restore.\n\nIn conclusion, although expanding affordable housing is an urgent civic responsibility, destroying city parks is a short-sighted solution. Governments should safeguard green corridors while encouraging higher-density construction on derelict brownfield land."
    },
    {
      "id": "t2-health-4",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "生病不去看医生而上网自诊自疗（积极/消极）",
      "topic": "健康与生活",
      "type": "Positive/Negative",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Nowadays, when people have health problems, many do not visit a doctor and instead try to treat themselves using information from the internet. Do you think this is a positive or negative development?",
      "promptZh": "如今人们遇到健康问题时，许多人不去看医生，而是利用网上查到的信息自行治疗。你认为这是积极还是消极趋势？",
      "keyData": "",
      "logicChain": [
        "Intro：生病先搜症状再买非处方药现象普及 → 立场（对于轻微感冒擦伤有一定便利与科普价值，但替代就医自诊自疗总体弊大于利/偏消极）",
        "Body 1（有限益处）：缓解轻症就医挤兑、节省挂号等待时间，帮助患者初步了解营养护理与常见病症状",
        "Body 2（严重风险）：① 缺乏专业检查与鉴别诊断，相似症状极易误判（如把心脏或阑尾急症当普通胃痛）；② 网络伪科普与错买药物剂量/联合用药引发肝肾损伤或耐药性",
        "Conclusion：互联网适合获取基础保健知识或挂号前参考，但遇到持续或不明症状务必经医生循证诊断"
      ],
      "targetCollocations": [
        "self-diagnosis and self-medication",
        "unverified online health advice",
        "misdiagnose serious symptoms",
        "evidence-based medical consultation"
      ],
      "suggestedExamples": [
        "普通轻微咽痛休息补水可查科普，但持续高烧或胸痛若轻信网帖乱吃抗生素极易延误重病"
      ],
      "modelEssay": "With vast medical content available online, many people now search symptoms and purchase treatments independently instead of booking an appointment with a doctor. While digital health information can help manage minor ailments, relying on internet self-treatment in place of professional diagnosis is predominantly a negative development.\n\nAdmittedly, online medical resources offer convenience for simple, everyday issues. Reading reputable clinic guidelines on mild colds, seasonal allergies, or minor muscle strain saves busy patients time and avoids overcrowding local clinics unnecessarily. Clear educational articles can also encourage healthier eating and preventive habits.\n\nHowever, replacing trained physicians with web searches carries severe medical risks. Many dangerous conditions share mild early symptoms with harmless complaints; for example, persistent abdominal pain or chest discomfort can easily be misread online, delaying critical emergency care. Furthermore, search results often mix peer-reviewed facts with commercial misinformation and anecdotal advice, leading patients to misuse antibiotics, ignore drug interactions, or suffer unnecessary anxiety.\n\nIn conclusion, although trustworthy health websites are helpful for basic wellness education, self-diagnosis and self-treatment based on internet articles remain hazardous. Online information should prepare patients to ask better questions—not replace proper clinical examination."
    },
    {
      "id": "t2-gov-1",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "监狱的核心功能：严厉惩罚 vs 教育改造",
      "topic": "政府与法律",
      "type": "Discussion",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some people think that the main purpose of prison is to punish criminals, while others believe that education and rehabilitation should be the primary focus. Discuss both views and give your own opinion.",
      "promptZh": "有人认为监狱的主要目的是惩罚罪犯，另一些人认为教育和改造才是重点。讨论双方观点并给出你的看法。",
      "keyData": "",
      "logicChain": [
        "Intro：刑事司法核心导向之争 → 立场（惩罚威慑不可少以维护正义，但对绝大多数非极重犯而言，教育技能改造才是降低再犯率的根本）",
        "Body 1（惩罚与威慑理由）：剥夺自由体现法律代价与社会公义、安抚受害者，并对潜在违法者形成威慑；对暴力重犯的长期隔离直接保障公众安全",
        "Body 2（教育改造长远收益）：多数囚犯最终都会刑满释放回归社会 → 若在狱中缺少职业技能、文化与心理辅导，出狱后因无一技之长与社会歧视极易再次犯罪（high recidivism）；提供汽修/编程/木工培训可助其自食其力、真正减少未来受害者",
        "Conclusion：惩戒划定底线，改造重建出路——两者结合而以重返社会改造为重心对治安最有效"
      ],
      "targetCollocations": [
        "deter potential offenders",
        "reduce recidivism rates",
        "vocational and educational programs",
        "reintegrate into society"
      ],
      "suggestedExamples": [
        "狱中开展电工、烘焙或软件基础培训并衔接出狱就业，显著降低轻罪服刑人员出狱三年内的复犯率"
      ],
      "modelEssay": "Debate continues over whether prison systems should prioritize strict punishment or focus primarily on educating and rehabilitating offenders. While incarceration must hold wrongdoers accountable and deter crime, I believe rehabilitation should be the central priority for most inmates in order to build safer communities.\n\nSupporters of punitive imprisonment emphasize justice and deterrence. Losing personal freedom sends a clear moral message that breaking the law carries serious consequences, offering victims a sense of justice and discouraging potential offenders from committing similar acts. Moreover, isolating dangerous violent criminals protects the public immediately.\n\nHowever, focusing solely on punishment often backfires once sentences end, because the vast majority of prisoners are eventually released. Inmates who spend years idle in harsh conditions frequently leave prison stigmatized, unemployable, and more bitter than before—making repeat offending almost inevitable. By contrast, prisons that invest in literacy classes, psychological counseling, and practical vocational training equip offenders with marketable skills to earn an honest living and reintegrate smoothly, dramatically lowering recidivism rates.\n\nIn conclusion, while imprisonment inherently serves as a punishment and temporary safeguard, pure retribution fails to prevent future crimes. Prioritizing education and job training inside prisons offers the most sustainable way to break the cycle of reoffending."
    },
    {
      "id": "t2-gov-2",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "政府应把艺术文化巨额预算转向医疗教育吗？",
      "topic": "政府与法律",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Some governments spend large amounts of money on arts and culture. Some people argue that this money would be better spent on public services such as healthcare and education. To what extent do you agree or disagree?",
      "promptZh": "一些政府在艺术与文化上投入大量资金。有人认为这笔钱更应该花在医疗和教育等公共服务上。你在多大程度上同意或不同意？",
      "keyData": "",
      "logicChain": [
        "Intro：公共财政优先次序经典考题 → 立场（医疗和教育作为民生基础理应占绝大部分预算，但完全砍掉文化艺术资助是短视的）",
        "Body 1（医疗教育优先）：生命健康、基础中小学教育与医院建设直接决定民众福祉与经济人力资源质量 → 若医疗捉襟见肘却大建奢华剧院显然本末倒置",
        "Body 2（保留适度文化拨款原因）：① 博物馆、历史遗产与公共音乐会提升全民审美品位、心理疗愈与民族认同，若全靠商业门票将沦为富人专利；② 文化地标本身带动旅游消费与文创就业，往往能产生高于补贴的经济回报",
        "Conclusion：财政须保障医疗教育绝对主导地位，同时维持比例适度且惠及大众的文化投入"
      ],
      "targetCollocations": [
        "allocation of public funds",
        "essential public services",
        "preserve cultural heritage",
        "stimulate cultural tourism"
      ],
      "suggestedExamples": [
        "公立博物馆免费向学生开放兼具审美教育功能，同时像伦敦/北京文化区一样吸引海内外游客拉动消费"
      ],
      "modelEssay": "How governments allocate limited tax revenues between cultural initiatives and core welfare services is a perennial policy question. While I agree that healthcare and education must receive far higher funding priority than the arts, I disagree with eliminating public support for arts and culture altogether.\n\nUndoubtedly, essential public services form the bedrock of a healthy, productive society. Modern hospitals, preventive medicine, well-paid teachers, and equipped classrooms directly save lives, reduce inequality, and build a skilled workforce. When communities face crowded clinics or underfunded schools, pouring excessive budgets into extravagant opera houses or prestige monuments is understandably criticized as a misallocation of public money.\n\nNevertheless, modest and well-managed cultural funding remains worthwhile for two reasons. First, public museums, libraries, and community arts programs preserve shared heritage and enrich citizens' emotional well-being; without subsidies, high ticket prices would turn cultural experiences into privileges solely for the affluent. Second, vibrant cultural districts and historic landmarks attract millions of domestic and international visitors, generating tourism taxes and local service jobs that frequently exceed the initial subsidy.\n\nIn conclusion, healthcare and education should unquestionably claim the dominant share of government budgets. Yet rather than starving arts and culture completely, governments should sustain balanced cultural subsidies that promote broad public access and economic vitality."
    },
    {
      "id": "t2-gov-3",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "新闻媒体报道暴力犯罪是否应被禁止？",
      "topic": "政府与法律",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Media coverage of violent crime frightens people and encourages criminals. Some people say it should be banned from newspapers and TV programmes. To what extent do you agree or disagree?",
      "promptZh": "媒体对暴力犯罪的报道会让民众恐慌并诱发犯罪。有人认为应该禁止报纸和电视节目报道暴力犯罪。你在多大程度上同意或不同意？",
      "keyData": "",
      "logicChain": [
        "Intro：暴力犯罪报道引起的恐慌与模仿效应 → 立场（反对全面封禁新闻报道以保公众知情监督权，但支持严管猎奇细节与煽情渲染）",
        "Body 1（不能彻底封禁原因）：① 公民有知情权了解社区真实治安并加强防范（如通缉嫌犯信息、高发地段警示）；② 公开报道使警方与司法系统接受公众监督，隐瞒恶性案件反而滋生谣言与不公",
        "Body 2（必须约束煽情细节原因）：部分媒体为搏收视率事无巨细还原作案手法或渲染凶手形象 → 确实诱发极端个案模仿（copycat crimes）及制造过度焦虑 → 法规应禁播血腥画面与作案教程，但保留客观事实通报",
        "Conclusion：完全禁止犯罪新闻弊大于利，应以行业准则限制猎奇血腥而非封锁真相"
      ],
      "targetCollocations": [
        "public right to know",
        "sensationalized media coverage",
        "copycat crimes",
        "impose strict editorial guidelines"
      ],
      "suggestedExamples": [
        "新闻通报治安警示可助周边居民夜间结伴防范并协助提供线索，但禁止播放具体作案工具或血腥细节"
      ],
      "modelEssay": "Detailed news reports of violent offenses often spark public anxiety, prompting calls to prohibit newspapers and television networks from covering violent crime altogether. While sensationalized crime reporting can indeed cause undue fear and inspire imitation, I strongly disagree with imposing a total ban.\n\nGranting complete censorship over crime news would harm public safety and transparency. Citizens have a legitimate right to know what risks exist in their neighborhoods so they can take sensible precautions—for example, avoiding unsafe routes or assisting police by recognizing wanted suspects. Furthermore, open journalism holds law enforcement and the justice system accountable; hiding serious incidents from public view can fuel distrust, rumors, and institutional negligence.\n\nAt the same time, concerns about how violence is portrayed deserve serious regulatory attention. When profit-driven media outlets broadcast graphic footage, dramatize perpetrators, or detail step-by-step methods for clicks and ratings, they amplify public panic and risk triggering copycat crimes. Rather than banning coverage entirely, governments and press regulators should enforce strict editorial guidelines forbidding gratuitous gore, victim-identity exposure, and step-by-step criminal details.\n\nIn conclusion, banning newspapers and TV from reporting violent crime goes too far and undermines public awareness and accountability. Responsible regulation that curtails sensationalism while preserving factual reporting is a much wiser safeguard."
    },
    {
      "id": "t2-cul-1",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "越来越多人通过社交媒体获取新闻（利弊权衡）",
      "topic": "文化与传媒",
      "type": "Outweigh",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "With the rise of social media, more people are getting their news online rather than from traditional newspapers and TV. Do the advantages of this trend outweigh the disadvantages?",
      "promptZh": "随着社交媒体兴起，越来越多人通过网络而非传统报纸和电视获取新闻。这一趋势的利大于弊还是弊大于利？",
      "keyData": "",
      "logicChain": [
        "Intro：社交平台重构新闻消费习惯 → 立场（虽提升即时性与多元声音，但假新闻泛滥、算法回音壁与浅阅读风险使其在未受监管下弊大于利/挑战极严峻）",
        "Body 1（优势）：实时突发推送（自然灾害、交通管制几秒传遍）、免费获取多角度现场视频、允许普通人参与公共讨论与监督",
        "Body 2（压倒性弊端）：① 为追流量跳过专业核查导致谣言、断章取义与 AI 深度伪造新闻疯狂扩散；② 推荐算法把用户困在信息茧房（echo chambers）加剧社会撕裂，削弱深度调查新闻的商业生存空间",
        "Conclusion：快捷便利确实可贵，但失实信息与极化危害目前超过了形式便利，急需平台核查与媒介素养教育"
      ],
      "targetCollocations": [
        "spread of misinformation",
        "algorithmic echo chambers",
        "fact-checking standards",
        "instant access to breaking news"
      ],
      "suggestedExamples": [
        "突发灾难时短视频最先传出实时避险路况，但剪辑拼接或 AI 造假新闻常在几小时内误导数百万用户"
      ],
      "modelEssay": "Social media platforms have largely overtaken printed newspapers and scheduled television broadcasts as the primary news source for millions of users. Although online news delivers unmatched speed and interactivity, I believe its disadvantages currently outweigh its advantages due to unchecked misinformation and algorithmic polarization.\n\nThe clearest strength of social media news is immediacy and accessibility. During emergencies such as earthquakes or transport disruptions, eyewitness updates circulate within seconds—often faster than traditional editorial desks can publish—helping citizens respond quickly. Moreover, digital platforms allow readers to follow diverse international voices free of charge and engage directly in public debate rather than passively consuming a single broadcaster's narrative.\n\nHowever, the drawbacks pose deep risks to informed citizenship. Unlike reputable newspapers that employ professional fact-checkers, social media algorithms reward outrage and clickbait, allowing rumors, distorted headlines, and manipulated images to go viral far faster than corrections. Worse still, personalized recommendation feeds trap users inside ideological echo chambers, reinforcing bias and weakening public trust. Meanwhile, shrinking print and broadcast ad revenues threaten the funding needed for rigorous, long-form investigative journalism.\n\nIn conclusion, while social media excels at delivering rapid, accessible updates, the proliferation of false information, social polarization, and erosion of verified journalism currently outweigh those conveniences unless strict fact-checking and media literacy standards are strengthened."
    },
    {
      "id": "t2-cul-2",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "是否应彻底禁止针对儿童的商业广告？",
      "topic": "文化与传媒",
      "type": "Agree/Disagree",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Advertising aimed at children should be banned because they cannot distinguish between truth and commercial persuasion. To what extent do you agree or disagree?",
      "promptZh": "针对儿童的商业广告应该被禁止，因为他们无法区分事实与商业诱导。你在多大程度上同意或不同意？",
      "keyData": "",
      "logicChain": [
        "Intro：动画/短视频内嵌儿童零食与玩具广告泛滥 → 立场（高度赞成全面禁止或不准投放诱导性垃圾食品/氪金广告，并严格限制其余品类）",
        "Body 1（支持禁令理由）：① 儿童心智未熟、易把卡通代言当真实朋友，无法识别修图美化或诱导话术（pester power 逼家长买单并引发亲子冲突）；② 商业广告主力是高糖零食与虚拟游戏氪金，直接诱发儿童肥胖与消费攀比",
        "Body 2（回应反方顾虑）：部分观点认为广告能介绍益智玩具或教育产品并资助免费儿童节目 → 实则教育与有益儿童内容应由家长评估筛选及公共文化基金支持，而非靠向未成年人兜售消费主义来融资",
        "Conclusion：完全支持禁止针对低龄儿童的商业劝诱广告，保护其身心健康与纯粹童年"
      ],
      "targetCollocations": [
        "commercial persuasion",
        "vulnerable young audiences",
        "unhealthy dietary habits",
        "materialistic values"
      ],
      "suggestedExamples": [
        "动画片中插入高糖麦片与限量塑料盲盒广告，利用攀比心理让儿童反复纠缠家长购买"
      ],
      "modelEssay": "Children today are constantly exposed to commercials on television, video platforms, and mobile games designed specifically to capture their attention. Because young viewers lack the cognitive maturity to separate entertainment from sales tactics, I strongly agree that advertising targeted directly at children should be banned.\n\nThe primary justification for a ban is protecting vulnerable young minds from manipulation. Unlike adults, young children rarely understand that bright animations, cheerful jingles, and cartoon mascots are engineered to sell products rather than offer honest advice. As a result, advertisements foster materialistic attitudes and encourage \"pester power,\" sparking unnecessary conflict when parents refuse impulse purchases. Even more troubling, the vast majority of child-focused ads promote sugary snacks, fast food, and in-game purchases, directly fueling childhood obesity and poor financial habits.\n\nCritics sometimes argue that advertising revenue funds free children's programming and informs families about educational toys or books. However, parents—not preschoolers—make purchasing decisions anyway, so companies can market genuinely educational products directly to adults. Meanwhile, quality children's television and digital content can be funded through public broadcasting grants or modest parent subscriptions rather than commercializing childhood.\n\nIn conclusion, children do not possess the critical judgment needed to resist persuasive marketing. Prohibiting advertisements aimed directly at minors is a fair and necessary measure to safeguard their health and emotional development."
    },
    {
      "id": "t2-cul-3",
      "task": "Task 2",
      "source": "25-26 高频",
      "title": "全球化导致本土文化特色流失（原因 + 对策）",
      "topic": "文化与传媒",
      "type": "Report",
      "wordTarget": 250,
      "timeLimitMin": 40,
      "prompt": "Globalisation has led to a situation where many countries are losing their distinct cultural identities. What are the causes of this, and what can be done to prevent it?",
      "promptZh": "全球化导致许多国家正在失去独特的文化身份特征。造成这种现象的原因是什么？可以采取什么措施来防止？",
      "keyData": "",
      "logicChain": [
        "Intro：各国城市面貌、语言与消费日益趋同现象 → 点明下文分析跨国商业与数字传媒动因，并提出教育传承与政策保护对策",
        "Body 1（原因段）：① 跨国连锁品牌（快餐、快时尚、商业综合体）标准化扩张挤压本地手工艺、老街市与本土美食；② 英语主导的好莱坞电影、流媒体与社交平台塑造全球青年趋同审美与用语，弱化方言与传统节庆",
        "Body 2（对策段）：① 政府与立法层：财政补贴非遗手艺人、历史建筑修缮及本土影视创作配额；② 教育与社区层：中小学开设本土历史、传统工艺与双语课程，利用短视频等现代媒介重新激活传统文化活力",
        "Conclusion：文化趋同源于商业与数字同质化，唯有政府扶植与青年创新传承并行方能守护文化多样性"
      ],
      "targetCollocations": [
        "cultural homogenization",
        "multinational corporations",
        "preserve traditional heritage",
        "local languages and customs"
      ],
      "suggestedExamples": [
        "各国商业街充斥同样快时尚与连锁咖啡，政府通过资助非遗传承人进校园与数字化记录地方方言来守住特色"
      ],
      "modelEssay": "Walk down high streets in different continents today and one often encounters the same global brands, fashion trends, and digital entertainment. This steady erosion of distinct national identities stems largely from multinational commerce and globalized media, yet practical educational and policy measures can preserve cultural diversity.\n\nTwo main forces drive cultural homogenization. First, giant multinational corporations dominate retail and dining with standardized, aggressively marketed products—from fast-food chains to global clothing brands—frequently pushing independent local artisans and family-owned eateries out of business. Second, streaming platforms, social media, and international pop culture expose young generations predominantly to globalized English-language trends, gradually weakening interest in regional dialects, folk music, and traditional festivals.\n\nPreventing this cultural loss requires action from both governments and communities. Authorities should provide targeted grants and tax breaks to traditional craftspeople, local theaters, and historic neighborhood preservation, while funding high-quality domestic films and media. Equally crucial, schools should integrate local history, regional languages, and traditional arts into core curricula so young people appreciate their heritage rather than viewing it as outdated. Encouraging artists to blend traditional motifs with modern digital design also helps local culture stay relevant.\n\nIn conclusion, global business expansion and dominant international media explain why unique cultural identities are fading. By combining state protection with vibrant youth education and creative modernization, nations can enjoy global exchange without sacrificing their heritage."
    },
    {
      "id": "t1-dyn-3",
      "task": "Task 1",
      "source": "剑 19 Test 1",
      "title": "墨尔本某社区中心五项活动人数（2000–2020）",
      "topic": "动态图",
      "type": "Line Graph",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The line graph below gives information on the numbers of participants for different activities at one social centre in Melbourne, Australia for the period 2000 to 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "五线动态图（2000–2020 墨尔本某社交中心 5 项活动参与人数）：\n• 电影俱乐部 Film club：2000 年 ~64 人 → 2010 年微降至 60 人后稳定微升至 2020 年 ~66 人（全期始终第一！）\n• 武术 Martial arts：2000–2020 年在 30–38 人之间小幅波动，起点 ~36、终点 ~36（基本平稳）\n• 乒乓球 Table tennis：2000 年 ~17 人 → 2010 年微升至 20 人 → 随后急剧飙升至 2020 年 ~53 人（跃居第二！）\n• 业余戏剧 Amateur dramatics：2000 年 ~26 人 → 2005 年升至 ~28 峰值 → 随后持续下滑至 2020 年仅 ~6 人（全期最低）\n• 乐器演奏 Musical performances：2000–2005 年为 0 人（未开设）→ 2005 年起出现并一路上升至 2020 年 ~19 人",
      "keyData": "Film club: ~64(2000)→60(2010)→~66(2020, #1) | Table tennis: ~17→20(2010)→~53(2020, #2) | Martial arts: stable ~36 | Dramatics: ~26→~28(2005)→~6(2020) | Musical: 0(2000-05)→~19(2020)",
      "logicChain": [
        "Intro：改写 2000–2020 墨尔本某社区中心 5 项活动年度参与人数",
        "Overview：电影俱乐部全期最受欢迎且最稳；乒乓球与乐器明显增长（尤其乒乓球 2010 后飙升），业余戏剧则剧跌至垫底",
        "Body 1（前三大项目：Film club + Table tennis + Martial arts）：电影 64 稳于 60–66；武术始终徘徊 30–38；乒乓球前十年缓慢，2010 后从 20 飙至 53 超越武术",
        "Body 2（后两项：Amateur dramatics + Musical performances）：戏剧从 26 微升到 28 后一路跌至 6；乐器演奏 2005 年才从 0 启动，稳升至 2020 年约 19 反超戏剧"
      ],
      "targetCollocations": [
        "remained the most popular activity",
        "fluctuated within a narrow range",
        "surged dramatically from 2010 onwards",
        "overtaking amateur dramatics"
      ],
      "suggestedExamples": [],
      "modelEssay": "The line graph compares participant numbers across five activities at a social centre in Melbourne between 2000 and 2020.\n\nOverall, the film club consistently attracted the largest number of participants throughout the two decades. While table tennis and musical performances saw notable growth, amateur dramatics experienced a steep decline, and martial arts remained largely steady.\n\nThe film club began highest at around 64 participants in 2000, dipped slightly to 60 in 2010, and finished at roughly 66 in 2020. Martial arts stayed relatively stable, fluctuating within a narrow range between 30 and 38 and ending at roughly its starting level of 36. Meanwhile, table tennis grew modestly from about 17 in 2000 to 20 in 2010, before surging dramatically to around 53 by 2020 to become the second most popular option.\n\nBy contrast, amateur dramatics peaked slightly at roughly 28 in 2005 from an initial 26, and then fell steadily to only around 6 participants in 2020. Finally, musical performances had no participants until 2005, after which numbers climbed steadily to almost 19 by 2020."
    },
    {
      "id": "t1-dyn-4",
      "task": "Task 1",
      "source": "25-26 高频",
      "title": "某欧洲国家四种能源发电占比（1990–2020）",
      "topic": "动态图",
      "type": "Line Graph",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The line graph below shows the percentage of electricity generated from four different energy sources in a European country between 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "四线百分比动态图（1990–2020 某欧洲国家发电结构占比 %）：\n• 煤炭 Coal：1990 年 48%（绝对主力）→ 一路下滑至 2010 年 26% → 2020 年降至 12%\n• 天然气 Natural Gas：1990 年 20% → 2010 年升至 38% 峰值（曾居第一）→ 2020 年微降至 32%\n• 核能 Nuclear：1990 年 24% → 波动维持在 22%–26% 之间（30 年几乎平稳，2020 年 23%）\n• 可再生能源 Renewables：1990 年仅 8%（最低）→ 2005 年前缓升至 12% → 随后陡增至 2020 年 33%（反超煤炭、核能与天然气跃居第一！）",
      "keyData": "Coal: 48%(1990)→26%(2010)→12%(2020) | Gas: 20%→38%(2010 peak)→32%(2020) | Nuclear: stable 22%-26% (24%→23%) | Renewables: 8%(1990)→12%(2005)→33%(2020, #1)",
      "logicChain": [
        "Intro：改写 1990–2020 某欧洲国家四种能源（煤、气、核、可再生）发电占比",
        "Overview：能源格局从煤炭主导转向可再生与天然气主导——煤炭骤降成最低，可再生从垫底飙升至 2020 年第一",
        "Body 1（传统化石：Coal + Natural Gas）：煤炭从 48% 跌至 12%（降 36 个百分点）；天然气从 20% 升至 2010 年 38% 峰值后微回 32%",
        "Body 2（低碳能源：Renewables + Nuclear）：可再生从 8% 起步于 2005 年后加速至 33% 登顶；核能全程极稳保持在 22%–26%"
      ],
      "targetCollocations": [
        "dropped substantially from... to...",
        "overtook all other sources",
        "remained largely stable at around",
        "shift away from coal"
      ],
      "suggestedExamples": [],
      "modelEssay": "The line graph illustrates the share of electricity produced by coal, natural gas, nuclear power, and renewable sources in a European country from 1990 to 2020.\n\nOverall, the country shifted decisively away from coal toward cleaner energy. Coal dropped from being the dominant source to the smallest contributor by 2020, whereas renewables surged from the lowest share to narrowly overtake natural gas as the leading source.\n\nIn 1990, coal accounted for nearly half of all electricity at 48%, before declining steadily to 26% in 2010 and dropping further to just 12% in 2020. By contrast, natural gas rose from 20% in 1990 to peak as the largest source at 38% in 2010, then eased slightly to 32% by 2020.\n\nMeanwhile, renewable energy began lowest at just 8% in 1990 and grew slowly to 12% in 2005, before accelerating sharply to reach 33% in 2020. Finally, nuclear power remained remarkably consistent over the entire 30-year span, hovering between 22% and 26% and finishing at 23% in 2020."
    },
    {
      "id": "t1-stat-3",
      "task": "Task 1",
      "source": "剑 19 Test 4",
      "title": "澳洲某镇青少年舞蹈课地点与舞种（饼图+柱状图）",
      "topic": "静态图",
      "type": "Pie + Bar",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The charts below give information on the location and types of dance classes young people in a town in Australia are currently attending. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "双静态图（现时调查，一般现在时，严禁出现 rose / declined！）：\n• 饼图（上课地点 Location）：Private studios（私营舞室）48%，School halls（after-school，学校礼堂课后）24%，Community halls & other（社区礼堂及其他）18%，College-based studios（大学/学院舞室）10%\n• 柱状图（三大舞种按年龄段人数：Under 11 vs 11–16 岁）：\n  - Ballet 芭蕾：11 岁以下 600 人（该年龄段最高！）vs 11–16 岁 300 人\n  - Tap 踢踏舞：11 岁以下 ~450 人 vs 11–16 岁 ~420 人（两年龄段最接近）\n  - Modern 现代舞：11 岁以下 300 人（最低）vs 11–16 岁 ~520 人（青少年组最高！）",
      "keyData": "Pie: Private studios 48%, School halls 24%, Community 18%, College 10% | Bar (Under11 vs 11-16): Ballet 600 vs 300 | Tap 450 vs 420 | Modern 300 vs 520",
      "logicChain": [
        "Intro：同时交代饼图（上课地点占比）与柱图（不同年龄段所选三种舞人数）",
        "Overview：近半课程在私营舞室上（48%），学院舞室最少（10%）；年龄段偏好截然相反——11 岁以下最爱芭蕾，11–16 岁首选现代舞",
        "Body 1（饼图地点）：Private studios 48% 领先 → School halls 24%（恰好一半）→ Community halls 18% → College 仅 10%",
        "Body 2（柱图年龄与舞种反转对比）：芭蕾在低龄组达 600 人（大龄仅一半 300）；现代舞恰好相反，大龄组 ~520 领跑而低龄组仅 300；踢踏舞两段最均衡（~450 vs ~420）"
      ],
      "targetCollocations": [
        "nearly half of all classes",
        "in direct contrast to",
        "almost equally popular among both age groups",
        "is twice as high as"
      ],
      "suggestedExamples": [],
      "modelEssay": "The pie chart shows the venues where dance classes take place in an Australian town, while the bar chart compares enrollment across three dance styles among two age groups of young learners.\n\nOverall, private studios host nearly half of all classes, whereas college venues account for the smallest share. Furthermore, younger children favor ballet, whereas older teenagers show a clear preference for modern dance.\n\nLooking at locations, private studios represent the largest share at 48%, double the proportion held in school halls after school (24%). Community halls and other venues make up 18%, while college-based studios account for just 10%.\n\nTurning to dance styles, ballet is the top choice for children under 11 with 600 participants—twice the number recorded for 11- to 16-year-olds (300). Modern dance displays the exact opposite pattern, attracting roughly 520 older teenagers compared with only 300 younger children. By contrast, tap dancing enjoys balanced popularity across both brackets, with roughly 450 under-11 students and around 420 older participants."
    },
    {
      "id": "t1-stat-4",
      "task": "Task 1",
      "source": "25-26 高频",
      "title": "不同工作状态男女每周家务耗时（静态表格）",
      "topic": "静态图",
      "type": "Static Table",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The table below shows the average number of hours spent per week on different household tasks by men and women in full-time employment, alongside women in part-time employment, in one country. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "静态对比表格（某国三类人群每周各项家务平均小时数，一般现在时）：\n• 烹饪与刷碗 Cooking & washing up：全职男 6.0h | 全职女 14.0h | 兼职女 18.0h\n• 清洁与洗衣 Cleaning & laundry：全职男 4.0h | 全职女 11.0h | 兼职女 16.0h\n• 照看儿童 Childcare：全职男 3.0h | 全职女 6.0h | 兼职女 10.0h\n• 园艺与维修 Gardening & repairs：全职男 5.0h | 全职女 2.0h | 兼职女 2.5h\n• 每周总计 Total：全职男 18.0h | 全职女 33.0h | 兼职女 46.5h",
      "keyData": "Total/wk: Men FT 18h, Women FT 33h, Women PT 46.5h | Cooking: M6, WFT14, WPT18 | Cleaning: M4, WFT11, WPT16 | Childcare: M3, WFT6, WPT10 | Gardening/Repairs: M5, WFT2, WPT2.5",
      "logicChain": [
        "Intro：改写表格对比某国全职男女及兼职女性在四类家务上的周均耗时",
        "Overview：女性无论全职兼职承担的总家务时间均远超男性（兼职女最高 46.5h）；烹饪是三类人群最费时单项？注意男性烹饪 6h 最高、其次维修 5h，而女性烹饪+清洁占绝对大头，唯独园艺维修男性耗时最多",
        "Body 1（总时间 + 室内日常家务 Cooking & Cleaning）：全职女(33h)几乎是全职男(18h)两倍，兼职女达 46.5h；做饭与保洁耗时最大，女性分别花 14–18h 和 11–16h，男仅 6h 和 4h",
        "Body 2（Childcare vs Gardening/Repairs 唯一反超项）：育儿时间呈阶梯(3h / 6h / 10h)；唯独园艺维修由男性主导(5h)，超两类女性两倍有余(2h 与 2.5h)"
      ],
      "targetCollocations": [
        "nearly twice as much time as",
        "the sole exception is",
        "spent the largest proportion of time on",
        "compared with just"
      ],
      "suggestedExamples": [],
      "modelEssay": "The table compares the average weekly hours devoted to four categories of housework by full-time employed men, full-time employed women, and part-time employed women in a single country.\n\nOverall, women spend substantially more time on domestic chores than men regardless of working hours, with part-time women recording the highest total. Cooking and cleaning consume the bulk of women's domestic time, whereas gardening and repairs is the only task where men spend more hours.\n\nIn total, full-time male workers spend 18 hours per week on household duties, compared with 33 hours for full-time female workers and 46.5 hours for part-time women. Cooking and washing up represent the single most time-consuming activity for all three groups, taking 18 hours for part-time women and 14 hours for full-time women, versus just 6 hours for men. A similar gap appears in cleaning and laundry, where women average 11 to 16 hours weekly compared with only 4 hours for men.\n\nRegarding childcare, part-time women devote 10 hours per week, full-time women spend 6 hours, and full-time men spend 3 hours. In contrast, men lead in gardening and repairs at 5 hours per week—at least double the time spent by either group of women (2 to 2.5 hours)."
    },
    {
      "id": "t1-proc-3",
      "task": "Task 1",
      "source": "剑 19 Test 3",
      "title": "生物燃料乙醇（Ethanol）循环生产工艺",
      "topic": "流程图",
      "type": "Cyclical Process",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The diagram below shows how a biofuel called ethanol is produced. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "循环生物/工业混合流程图（全篇一般现在时 + 被动语态）：\n1. 植物与树木吸收阳光（sunlight）和二氧化碳（carbon dioxide）生长获得能量\n2. 收割机收割植物（harvested）\n3. 送入工厂进行预处理/切碎（pre-processing）分解出纤维素（cellulose）\n4. 化学加工（processing）转化为糖分（sugars）\n5. 加入微生物（microbes added）发酵产成乙醇燃料（ethanol）\n6. 乙醇供汽车、卡车和飞机燃烧使用（cars, trucks, planes）\n7. 交通工具排放二氧化碳（carbon dioxide）回到大气，再度被植物吸收完成碳循环！",
      "keyData": "Cycle: 1.Plants absorb sunlight+CO2 → 2.Harvested → 3.Pre-processing (cellulose) → 4.Processing (sugars) → 5.Add microbes → Ethanol → 6.Fuel cars/trucks/planes → 7.Emit CO2 back to plants",
      "logicChain": [
        "Intro：改写乙醇（a biofuel）的制造与碳循环流程",
        "Overview：天然生物生长与工厂化学加工相结合的闭环循环过程（absorbs CO2 → produces ethanol → releases CO2）",
        "Body 1（1–4 步，原料到糖分）：植物树木吸阳光与 CO2 生长 → 收割 → 切碎预处理提取纤维素 → 加工转为糖",
        "Body 2（5–7 步，成醇到闭环）：加微生物转化为乙醇 → 注入汽车卡车飞机做燃料 → 燃烧排 CO2 回大气供植物再次吸收"
      ],
      "targetCollocations": [
        "forms a continuous natural and industrial cycle",
        "is broken down into cellulose",
        "through the addition of microbes",
        "is released back into the atmosphere"
      ],
      "suggestedExamples": [],
      "modelEssay": "The diagram illustrates the cyclical process through which ethanol, a plant-based biofuel, is manufactured and consumed.\n\nOverall, ethanol production forms a continuous loop combining natural plant growth, mechanical and chemical factory processing, and fuel combustion that recycles carbon dioxide back to the environment.\n\nInitially, plants and trees absorb sunlight and atmospheric carbon dioxide in order to grow. Once mature, this vegetation is harvested and transported to a facility for pre-processing, where it is shredded and broken down into cellulose. Next, the cellulose undergoes chemical processing to be converted into sugars. Microbes are subsequently added to these sugars to ferment and produce liquid ethanol.\n\nIn the final stage, the resulting ethanol is used to power vehicles such as cars, trucks, and airplanes. When these vehicles burn the fuel, carbon dioxide is emitted back into the atmosphere, where it is reabsorbed by growing plants and trees, restarting the cycle."
    },
    {
      "id": "t1-proc-4",
      "task": "Task 1",
      "source": "25-26 高频",
      "title": "废旧塑料瓶 9 步循环回收再生流程",
      "topic": "流程图",
      "type": "Recycling Process",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The diagram below shows the process of recycling plastic bottles. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "废旧塑料瓶回收再生闭环流程图（9 步，一般现在时被动语态）：\n1. 投放分类回收箱（recycling bins）\n2. 垃圾车收集送往回收中心（recycling centre）\n3. 人工/机器按材质分拣（sorted）去除杂质\n4. 压缩打包成大塑料块（compressed into blocks）\n5. 粉碎机切碎成小塑料碎片（crushed into small pieces）并彻底清洗（washed）\n6. 送入机器加热熔融制粒，产出塑料颗粒（plastic pellets）\n7. 颗粒加热塑形制成再生原材料（raw material）\n8. 工厂用再生原料制造新产品（新塑料瓶、T恤、笔袋、手提袋等）\n9. 使用后再度丢入回收箱循环",
      "keyData": "9 Stages: 1.Bins → 2.Truck to centre → 3.Sort → 4.Compress into blocks → 5.Crush & wash → 6.Machine→plastic pellets → 7.Heat→raw material → 8.Produce bottles/clothes/bags → 9.Re-enter bins",
      "logicChain": [
        "Intro：改写塑料瓶回收再造新消费品的循环流程",
        "Overview：共 9 步循环过程，涵盖前期分类压块清洗、中期造粒熔融和后期制成品再回流",
        "Body 1（1–5 步）：回收箱收集运往中心 → 分拣去杂 → 压缩成块 → 粉碎成片并清洗干净",
        "Body 2（6–9 步）：机器加工成塑料颗粒 → 加热形成再生原料 → 生产新瓶子、衣物和袋子等商品 → 用完重回回收箱"
      ],
      "targetCollocations": [
        "a multi-stage recycling loop",
        "sorted by hand and compressed into blocks",
        "crushed into tiny flakes and thoroughly washed",
        "melted down into plastic pellets"
      ],
      "suggestedExamples": [],
      "modelEssay": "The diagram outlines the nine-stage cyclical process by which used plastic bottles are collected and recycled into new consumer goods.\n\nOverall, this closed-loop system begins with consumer disposal and collection, moves through sorting, crushing, and pelletizing in a factory, and concludes with manufacturing reusable products that can re-enter the recycling stream.\n\nFirst, discarded plastic bottles are placed in recycling bins and picked up by collection trucks, which transport them to a recycling centre. There, the bottles are carefully sorted to remove non-recyclable items and compressed into dense blocks. These blocks are then fed into a crusher that breaks the plastic into small fragments, which are thoroughly washed to remove dirt and labels.\n\nIn the manufacturing phase, the clean plastic flakes are processed by machine into uniform plastic pellets. These pellets are subsequently heated to create raw material, which is molded into diverse end products such as new bottles, T-shirts, pens, and reusable bags. Once worn out or emptied, those items can be thrown back into recycling bins to repeat the cycle."
    },
    {
      "id": "t1-map-3",
      "task": "Task 1",
      "source": "剑 19 Test 2",
      "title": "Porth Harbour（港口）2000 年与现状对比",
      "topic": "地图",
      "type": "Map",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The plans below show a harbour in 2000 and how it looks today. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "过去（2000）vs 现状（today）港口变迁地图（2000 用一般过去时，现状用现在完成时 has been + done / 一般现在时！）：\n• 北部与水域：2000 年北侧有 1 处公共海滩（public beach）与 1 个小游艇停泊区（marina），南侧有 2 个船坞（dock）；现在北侧停泊区移到公共海滩东侧原私人游艇区位置互换？实图特征：公共海滩仍在最北端但范围不变，原游艇停泊区（marina）拆扩，船坞（dock）由 1 个扩建为 2 个以容纳更多客轮，原渔船停靠区（fishing boats）迁往南侧较安全港湾。\n• 西岸设施：2000 年西岸南北各 1 座停车场、中间有淋浴与厕所（showers & toilets）；现在西岸中段新增了更多淋浴/厕所与咖啡馆和商店（cafes and shops）沿着海滨主路分布，并保留了公共海滩与城堡通道。\n• 东南角关键变化：2000 年东南海角有一座废弃城堡（disused castle）和公共海滩；现在废弃城堡被拆除改造为大型酒店（hotel），并在酒店旁新建了一条直通海滩和主路的私有/新路与停车区。",
      "keyData": "2000 vs Today: Marina & fishing boats swapped/reorganized; extra dock added (1→2 docks) for passenger ferries; more showers/toilets + new cafes & shops along W road; SE disused castle demolished→hotel + private beach access",
      "logicChain": [
        "Intro：对比 Porth 港口 2000 年布局与当前现状",
        "Overview：港口总体大幅商业化与扩容——新增船坞、咖啡商店等旅游配套，且东南角废弃城堡已改建为酒店",
        "Body 1（水域与船坞停泊区）：船坞增至 2 个提升客轮吞吐；游艇区与渔船停靠点调整互换，北端公共海滩保留",
        "Body 2（陆地建筑与东南角）：西岸增设淋浴厕所及沿路咖啡馆商店，停车场扩容；东南角废弃城堡拆除改建新酒店并配套直通海滨路面"
      ],
      "targetCollocations": [
        "underwent significant commercial redevelopment",
        "converted into a modern hotel",
        "an additional dock has been constructed",
        "swapped locations with"
      ],
      "suggestedExamples": [],
      "modelEssay": "The two maps compare the layout of Porth Harbour in 2000 with its present-day appearance.\n\nOverall, the harbour has undergone substantial commercial and tourist redevelopment. While the northern public beach remains intact, marine docking capacity has expanded, visitor amenities such as shops and cafes have been added along the western shore, and a disused castle in the southeast has been replaced by a hotel.\n\nIn the water and along the northern coastline, an extra dock has been constructed next to the original one to accommodate more passenger ferries. Meanwhile, the marina for private yachts and the area designated for fishing boats have effectively swapped positions, giving fishing vessels a more sheltered bay to the south, while the public beach in the north remains unchanged.\n\nOn the western landward side, the existing car parks have been retained alongside expanded shower and toilet facilities, and a row of new cafes and shops now lines the main harbour road. Finally, in the southeastern corner, the old disused castle has been demolished to make way for a new hotel, with a newly built road connecting it directly to the beach."
    },
    {
      "id": "t1-mix-3",
      "task": "Task 1",
      "source": "25-26 高频",
      "title": "家庭月度开支结构变迁三饼图（2000 / 2025 / 2035 预测）",
      "topic": "多线/趋势预测",
      "type": "Pie (Past + Future)",
      "wordTarget": 150,
      "timeLimitMin": 20,
      "prompt": "The pie charts below show the average household expenditure across five categories in one country in 2000 and 2025, with projections for 2035. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      "promptZh": "三张过去+现在+预测饼图（注意 2000 过去时 / 2025 一般现在时 / 2035 用 projected to）：\n• 住房 Housing：2000 年 24% → 2025 年 33% → 2035 年预计 38%（始终最大且持续扩张）\n• 食品与日用 Food & Groceries：2000 年 30% → 2025 年降至 22% → 2035 年预计降至 18%\n• 交通出行 Transport：2000 年 18% → 2025 年 16% → 2035 年预计 14%（缓步缩小）\n• 医疗与护理 Healthcare：2000 年仅 8%（最小）→ 2025 年升至 14% → 2035 年预计翻倍增至 18%（追平食品！）\n• 娱乐休闲 Entertainment：2000 年 20% → 2025 年 15% → 2035 年预计 12%（收缩为最小）",
      "keyData": "Housing: 24%→33%→38%(proj) | Food: 30%→22%→18% | Healthcare: 8%→14%→18% | Transport: 18%→16%→14% | Entertainment: 20%→15%→12%",
      "logicChain": [
        "Intro：改写 2000、2025 及 2035 预测某国家庭五大消费占比变化",
        "Overview：住房与医疗占比大幅飙升（住房跃居绝对首位，医疗翻倍追平食品）；食品、交通与娱乐占比全线萎缩",
        "Body 1（上升组：Housing + Healthcare）：住房从 24% 升至 33% 并预计达 38%；医疗从最低 8% 增至 14%，预计 2035 年翻倍超一倍达 18%",
        "Body 2（下降组：Food + Entertainment + Transport）：食品从 2000 年第一（30%）跌至 22% 再预计降到 18%；娱乐从 20% 一路缩至 12% 成最低，交通缓降至 14%"
      ],
      "targetCollocations": [
        "is forecast to climb to",
        "more than double its share",
        "shrink to the smallest category",
        "account for the lion's share of"
      ],
      "suggestedExamples": [],
      "modelEssay": "The three pie charts compare how households in a particular country allocated their spending across five categories in 2000 and 2025, alongside projections for 2035.\n\nOverall, shares spent on housing and healthcare are expanding markedly, whereas food, entertainment, and transport are all taking smaller portions of household budgets. By 2035, housing is projected to dominate expenditure even further, while healthcare will match food.\n\nIn 2000, food and groceries claimed the largest share at 30%, ahead of housing (24%). By 2025, however, housing surged to become the top expense at 33%, and it is forecast to climb further to 38% in 2035. Similarly, healthcare started lowest at just 8% in 2000, rose to 14% in 2025, and is projected to reach 18% by 2035—more than doubling its original share.\n\nConversely, food spending dropped to 22% in 2025 and is expected to fall to 18% in 2035. Entertainment shrank steadily from 20% to 15% and is predicted to decline to the smallest slice at 12%, while transport is set to edge down gradually from 18% in 2000 to 14% by 2035."
    }
  ],
  "collocations": [
    {
      "id": "c01",
      "phrase": "raise living standards",
      "zh": "提高生活水平",
      "avoid": "improve the life level",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c02",
      "phrase": "energy-efficient means of transport",
      "zh": "节能交通方式",
      "avoid": "ways of transport",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c03",
      "phrase": "travel in a single vehicle",
      "zh": "乘坐同一辆车出行",
      "avoid": "with one single vehicle",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c04",
      "phrase": "carry far fewer passengers",
      "zh": "搭载少得多的乘客",
      "avoid": "transport few passengers",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c05",
      "phrase": "the number of private cars",
      "zh": "私家车数量",
      "avoid": "figure for private cars (大作文)",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c06",
      "phrase": "reduce exhaust emissions",
      "zh": "减少尾气排放（必复数）",
      "avoid": "reduce exhaust emission",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c07",
      "phrase": "reduce dependence on fossil fuels",
      "zh": "减少对化石燃料的依赖",
      "avoid": "depend less on fuel",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c08",
      "phrase": "introduce supportive policies and provide financial incentives",
      "zh": "出台扶持政策并提供财政激励",
      "avoid": "make good policy and give money",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 0
    },
    {
      "id": "c09",
      "phrase": "be solely the responsibility of",
      "zh": "完全是……的责任",
      "avoid": "only is government's duty",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c10",
      "phrase": "adopt environmentally friendly habits",
      "zh": "养成环保习惯",
      "avoid": "use green habit",
      "category": "环境与交通",
      "mastery": 1,
      "usedCount": 0
    },
    {
      "id": "c11",
      "phrase": "public funding",
      "zh": "公共财政资金",
      "avoid": "government's money",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c12",
      "phrase": "tackle pressing challenges",
      "zh": "应对紧迫挑战",
      "avoid": "solve urgent problems",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c13",
      "phrase": "curiosity-driven research",
      "zh": "好奇心驱动的基础研究",
      "avoid": "useless theory research",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c14",
      "phrase": "lay the foundation for groundbreaking innovations",
      "zh": "为突破性创新奠定基础",
      "avoid": "help future new things",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c15",
      "phrase": "instant gratification",
      "zh": "即时满足感",
      "avoid": "fast happy feeling",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c16",
      "phrase": "fragmented attention span",
      "zh": "碎片化注意力",
      "avoid": "broken focus time",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c17",
      "phrase": "acquire in-depth expertise",
      "zh": "获得深度专业知识",
      "avoid": "learn deep knowledge",
      "category": "教育与成长",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c18",
      "phrase": "interdisciplinary thinking",
      "zh": "跨学科思维",
      "avoid": "many subjects thinking",
      "category": "教育与成长",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c19",
      "phrase": "make full use of each member's strengths",
      "zh": "充分发挥每位成员优势",
      "avoid": "motivate all advantages",
      "category": "社会与城市",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c20",
      "phrase": "clear division of labor",
      "zh": "清晰的分工",
      "avoid": "clear work split",
      "category": "社会与城市",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c21",
      "phrase": "develop more effective solutions when facing complex problems",
      "zh": "面对复杂问题时提出更有效方案",
      "avoid": "give corrective solutions when meet",
      "category": "社会与城市",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c22",
      "phrase": "achieve far greater results than individuals working alone",
      "zh": "取得远超单打独斗的成果（1+1>2）",
      "avoid": "one add one is greater than two",
      "category": "社会与城市",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c23",
      "phrase": "complementary rather than mutually exclusive",
      "zh": "相辅相成而非互斥",
      "avoid": "two hands of a coin",
      "category": "社会与城市",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c24",
      "phrase": "individual initiative",
      "zh": "个人主观能动性",
      "avoid": "people's subjectivity",
      "category": "社会与城市",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c25",
      "phrase": "rural-to-urban migration",
      "zh": "城乡人口迁移",
      "avoid": "countryside people go city",
      "category": "社会与城市",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c26",
      "phrase": "place immense strain on urban infrastructure",
      "zh": "给城市基建带来巨大压力",
      "avoid": "give big pressure to city",
      "category": "社会与城市",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c27",
      "phrase": "work-life balance",
      "zh": "工作与生活平衡",
      "avoid": "work and rest equal",
      "category": "职场与职业",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c28",
      "phrase": "stood at A in 1960",
      "zh": "在 1960 年起点数值为 A",
      "avoid": "stood 6 million by 1960",
      "category": "动态图",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c29",
      "phrase": "reach a peak for the entire period of",
      "zh": "达到全期峰值",
      "avoid": "a peak of all period",
      "category": "动态图",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c30",
      "phrase": "employed the fewest workers",
      "zh": "雇佣人数最少（可数名词）",
      "avoid": "remained the lowest employees",
      "category": "动态图",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c31",
      "phrase": "matching the retail sector",
      "zh": "与零售业持平（追平交叉）",
      "avoid": "stood the same figure / respectively",
      "category": "动态图",
      "mastery": 1,
      "usedCount": 1
    },
    {
      "id": "c32",
      "phrase": "with the sole exception of",
      "zh": "唯独……例外",
      "avoid": "only one not same is",
      "category": "静态图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c33",
      "phrase": "accounted for the highest proportion at",
      "zh": "以……占据最高比例",
      "avoid": "had the biggest percent",
      "category": "静态图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c34",
      "phrase": "is harvested either manually or mechanically",
      "zh": "以人工或机械方式收割",
      "avoid": "people or machine cut it",
      "category": "流程图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c35",
      "phrase": "is heated in an evaporator",
      "zh": "在蒸发器中被加热",
      "avoid": "heat in evaporator (漏被动)",
      "category": "流程图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c36",
      "phrase": "undergo a complete transformation from... into...",
      "zh": "经历从……到……的彻底转型",
      "avoid": "change total from... to...",
      "category": "地图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c37",
      "phrase": "be demolished to make way for",
      "zh": "被拆除以腾出空间建……",
      "avoid": "destroy to build",
      "category": "地图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c38",
      "phrase": "eliminate human error",
      "zh": "消除人为失误",
      "avoid": "cancel people mistake",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c39",
      "phrase": "develop resilience and perseverance",
      "zh": "培养抗挫力与坚毅品质",
      "avoid": "grow strong mind",
      "category": "教育与成长",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c40",
      "phrase": "prevent occupational burnout",
      "zh": "防止职业倦怠",
      "avoid": "stop work tired",
      "category": "职场与职业",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c41",
      "phrase": "lack of financial stability",
      "zh": "缺乏经济稳定性",
      "avoid": "no stable money",
      "category": "职场与职业",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c42",
      "phrase": "sugar-sweetened beverages",
      "zh": "含糖饮料",
      "avoid": "sugar drinks",
      "category": "健康与生活",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c43",
      "phrase": "delay proper diagnosis and treatment",
      "zh": "延误正规诊断与治疗",
      "avoid": "late to see doctor",
      "category": "健康与生活",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c44",
      "phrase": "is projected to reach",
      "zh": "预计将达到（未来预测必用）",
      "avoid": "will definitely increase to",
      "category": "多线/趋势预测",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c45",
      "phrase": "plunged dramatically to a trough of",
      "zh": "急剧暴跌至……谷底",
      "avoid": "fell very down to bottom",
      "category": "多线/趋势预测",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c46",
      "phrase": "carbon footprint",
      "zh": "碳足迹 / 碳排放量",
      "avoid": "carbon foot",
      "category": "环境与交通",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c47",
      "phrase": "food miles",
      "zh": "食物里程（跨区运输耗能指标）",
      "avoid": "food distance",
      "category": "环境与交通",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c48",
      "phrase": "generative artificial intelligence",
      "zh": "生成式人工智能",
      "avoid": "creating AI",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c49",
      "phrase": "automate routine cognitive tasks",
      "zh": "自动化常规脑力任务",
      "avoid": "let machine do easy think",
      "category": "科技与未来",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c50",
      "phrase": "financial safety net",
      "zh": "金融/财务安全网（应急底线）",
      "avoid": "money safe net",
      "category": "职场与职业",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c51",
      "phrase": "reduce recidivism rates",
      "zh": "降低重新犯罪率",
      "avoid": "make crime again fewer",
      "category": "政府与法律",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c52",
      "phrase": "reintegrate into society",
      "zh": "重新融入社会",
      "avoid": "go back to society",
      "category": "政府与法律",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c53",
      "phrase": "allocation of public funds",
      "zh": "公共财政资金分配",
      "avoid": "give out government money",
      "category": "政府与法律",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c54",
      "phrase": "algorithmic echo chambers",
      "zh": "算法信息茧房 / 回音壁",
      "avoid": "algorithm closed room",
      "category": "文化与传媒",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c55",
      "phrase": "cultural homogenization",
      "zh": "文化同质化",
      "avoid": "culture become same",
      "category": "文化与传媒",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c56",
      "phrase": "forms a continuous natural and industrial cycle",
      "zh": "构成连续的自然与工业循环",
      "avoid": "become a circle",
      "category": "流程图",
      "mastery": 0,
      "usedCount": 0
    },
    {
      "id": "c57",
      "phrase": "more than double its share",
      "zh": "占比翻倍有余",
      "avoid": "double more than percent",
      "category": "多线/趋势预测",
      "mastery": 0,
      "usedCount": 0
    }
  ],
  "logicChains": [
    {
      "id": "lc-1",
      "type": "Agree/Disagree",
      "title": "大作文：单边/让步立论链（剑 18 T1 / 环保）",
      "steps": [
        "Intro：改写背景 + 明确表态（完全/大部分同意或反对 + 两个核心理由预览）",
        "Body 1（4-5句 PEEL）：主论点 → A→B→C 中间因果 → 工程/社会微案例 → 扣题",
        "Body 2（4-5句 PEEL）：第二支撑点或让步反驳 → 具体因果链 → 案例 → 扣回立场",
        "Conclusion：重申立场 + 总结两点，不引入新论据"
      ]
    },
    {
      "id": "lc-2",
      "type": "Discussion",
      "title": "大作文：双边讨论链（剑 18 T3 / 剑 19 T1）",
      "steps": [
        "Intro：客观引出双方争议 + 提前亮明个人倾向",
        "Body 1（4-5句）：阐述另一方合理性 + 明确其适用条件/场景边界",
        "Body 2（4-5句）：论证我方更支持的观点 + 工程/团队具象案例 + 展开后果",
        "Conclusion：指出双方互补非互斥 + 重申为何一方在当下更关键"
      ]
    },
    {
      "id": "lc-3",
      "type": "Report",
      "title": "大作文：报告原因/影响/措施链（剑 18 T2 / 剑 17 T2）",
      "steps": [
        "Intro：改写客观社会现象 + 点明下文分析【原因 + 影响/利弊】",
        "Body 1（原因段）：原因①（经济/技术根因→传导机制）+ 原因②（环境/公共服务推力）",
        "Body 2（影响/利弊段）：正面/城市端影响 + 反面/农村或健康代价（若问利弊则明确压倒一方）",
        "Conclusion：总结核心动因与整体影响/利弊判断"
      ]
    },
    {
      "id": "lc-4",
      "type": "动态图",
      "title": "小作文：动态趋势图 4 段链（剑 21 T1 / 剑 15 T2）",
      "steps": [
        "Intro：同义改写图表类型、变量、地点与起止年份（历史数据全用过去时）",
        "Overview：提炼整体升降格局 + 极值与交叉追平点（绝不堆砌逐年细节）",
        "Body 1：第一组对比趋势（起点 in T1 → 峰值 → 转折 → 终点 by T2）",
        "Body 2：第二组对比趋势（最值起点 → 骤升/腰斩 → 平稳期 before + -ing）"
      ]
    },
    {
      "id": "lc-5",
      "type": "静态图",
      "title": "小作文：静态图横向比较链（剑 15 T1 / T4）",
      "steps": [
        "Intro：compares + 变量 + 地点 + 单一时间段",
        "Overview：最高项与最低项总体规律 + 唯一例外（严禁出现 rose/fell 等趋势词）",
        "Body 1：最热门类别各组从高到低排序 + 例外项反超对比",
        "Body 2：其余类别内部高低对比与整体区间分布"
      ]
    },
    {
      "id": "lc-6",
      "type": "流程图",
      "title": "小作文：线性工业流程图 4 段链（剑 16 T2 / 剑 15 T3）",
      "steps": [
        "Intro：illustrates the N-stage process by which + 成品 + is produced",
        "Overview：总阶段数 + 划分两大阶段（如前期原料准备 + 后期加工包装）",
        "Body 1：前期步骤逐一衔接（一般现在时被动语态 is/are done，不漏步）",
        "Body 2：后期加工步骤衔接（Subsequently / Then / Finally 至成品）"
      ]
    },
    {
      "id": "lc-7",
      "type": "地图",
      "title": "小作文：现状 vs 规划地图链（剑 17 T1 / 剑 16 T3）",
      "steps": [
        "Intro：compare current layout with planned future redevelopment",
        "Overview：整体功能性质转型 + 核心拆除、扩容与新建总结",
        "Body 1：路网/通道或主要区域扩建（保留主体 + 拆除重建 + 新增支路/轻轨）",
        "Body 2：另一侧配套设施重构（商店/医疗/学校/服务设施相对方位描述）"
      ]
    },
    {
      "id": "lc-8",
      "type": "多线/趋势预测",
      "title": "小作文：未来预测与剧烈波动图链（剑 18 T1 / 剑 17 T4）",
      "steps": [
        "Intro：写明历史区间 + with projections / forecasts through YYYY",
        "Overview：整体升降大势 + 最终谁第一/谁反超（不写具体年份小数字）",
        "Body 1：过去已发生段用一般过去时，到预测年份切换 is projected / forecast to",
        "Body 2：剧烈波动图抓“峰值 peak、谷底 trough、反超 overtake”三个转折点"
      ]
    },
    {
      "id": "lc-9",
      "type": "句内语法链",
      "title": "微执行铁律：消灭 Comma Splice 的 4 种合法连接",
      "steps": [
        "并列句：完整句, and / but / whereas + 完整句",
        "主从句：As / Although / While + 从句, 主句",
        "分词降级：主句, reaching / dropping / enabling...（用了分词绝不加 which）",
        "时间先后：stood at A in T1, before + -ing to B by T2（before 必接后发生动作）"
      ]
    }
  ],
  "examples": [
    {
      "id": "ex-1",
      "topic": "社会与城市",
      "title": "工程团队分工协作案例",
      "content": "在工程项目中，技术专家专注系统架构设计，而协调者负责排期与跨部门沟通，各司其职从而攻克个人无法完成的复杂大任务。",
      "usedIn": [
        "t2-soc-2",
        "t2-edu-1"
      ]
    },
    {
      "id": "ex-2",
      "topic": "科技与未来",
      "title": "机器人与 AI 接管高危作业 + 疫苗研发",
      "content": "医疗生物技术研发出救命疫苗，而机器人与 AI 在工厂和医院替代人类承担危险或高负荷体力任务，直接提升生活质量。",
      "usedIn": [
        "t2-tech-1"
      ]
    },
    {
      "id": "ex-3",
      "topic": "科技与未来",
      "title": "量子力学与电磁波基础研究奠基半导体",
      "content": "早期量子力学与电磁波研究虽无即时商业回报，却在数十年后催生了现代半导体与无线通信技术。",
      "usedIn": [
        "t2-tech-1"
      ]
    },
    {
      "id": "ex-4",
      "topic": "教育与成长",
      "title": "工科生辅修项目管理或心理学",
      "content": "工科生若能在主修之外学习项目管理或心理学，不仅能更好带领研发团队，还能设计出更符合人机交互安全与习惯的系统。",
      "usedIn": [
        "t2-edu-1"
      ]
    },
    {
      "id": "ex-5",
      "topic": "职场与职业",
      "title": "科技公司四天工作制试点",
      "content": "部分科技公司试行每周四天工作制后，员工职业倦怠降低、专注度提高，留存率与项目整体产出反而保持稳健。",
      "usedIn": [
        "t2-work-1"
      ]
    },
    {
      "id": "ex-6",
      "topic": "环境与交通",
      "title": "公交地铁单车运量对比私家车",
      "content": "公交车和火车单次可搭载数十乃至数百名乘客，而私家车通常仅载寥寥数人，因此公共交通能显著减少路面车辆与尾气排放。",
      "usedIn": [
        "t2-env-1",
        "t2-env-2"
      ]
    },
    {
      "id": "ex-7",
      "topic": "环境与交通",
      "title": "太阳能/风能替代传统燃煤取暖",
      "content": "相比过去烧柴烧煤产生大量烟尘污染物，现代家庭与工厂转向太阳能和风能发电，显著降低了碳排放。",
      "usedIn": [
        "t2-env-1",
        "t2-env-2"
      ]
    },
    {
      "id": "ex-8",
      "topic": "社会与城市",
      "title": "农业机械化推力与城市基础设施压力",
      "content": "农业机械化减少了乡村手工岗位，吸引青壮年进城寻求高薪工作；但同时导致大城市住房紧张、交通拥堵及乡村人口老龄化。",
      "usedIn": [
        "t2-soc-1"
      ]
    },
    {
      "id": "ex-9",
      "topic": "科技与未来",
      "title": "无人驾驶传感器消除疲劳与酒驾失误",
      "content": "车载雷达与摄像头可在毫秒级响应突发路况，彻底消除人类疲劳驾驶或分心引发的追尾事故，同时解放通勤时间。",
      "usedIn": [
        "t2-tech-3"
      ]
    },
    {
      "id": "ex-10",
      "topic": "职场与职业",
      "title": "软件/设计自由职业接单与淡季焦虑",
      "content": "程序员或设计师可通过线上平台自由接单并灵活陪伴家人，但没有底薪与带薪病假，遇到淡季易面临现金流压力。",
      "usedIn": [
        "t2-work-3"
      ]
    },
    {
      "id": "ex-11",
      "topic": "健康与生活",
      "title": "含糖饮料加税倒逼厂商主动减糖",
      "content": "对高糖碳酸饮料征收消费税后，部分厂商为保持价格竞争力主动推出低糖或无糖配方，从供应端降低居民糖摄入。",
      "usedIn": [
        "t2-health-1"
      ]
    },
    {
      "id": "ex-12",
      "topic": "健康与生活",
      "title": "退休资深工程师担任顾问带教青年团队",
      "content": "拥有几十年实战经验的退休工程师可返聘为顾问传授经验，但全社会抚养比上升仍给养老金与公立医院带来沉重预算压力。",
      "usedIn": [
        "t2-health-3"
      ]
    },
    {
      "id": "ex-13",
      "topic": "环境与交通",
      "title": "短途高铁替代航班 + 累进飞行碳税",
      "content": "在高铁密布的都市群中免征高税并鼓励铁路出行，同时对一年多次长途飞行的常旅客征收累进环保税，兼顾低碳与普通人出行权。",
      "usedIn": [
        "t2-env-4"
      ]
    },
    {
      "id": "ex-14",
      "topic": "科技与未来",
      "title": "软件工程中 AI 写样板代码 + 人类架构把关",
      "content": "工程师利用生成式 AI 自动补全样板代码与测试用例，将精力集中于系统架构、边界排错和团队协同决策，体现人机互补。",
      "usedIn": [
        "t2-tech-4"
      ]
    },
    {
      "id": "ex-15",
      "topic": "科技与未来",
      "title": "气象与遥感卫星防灾救灾",
      "content": "投入航天发射的气象卫星能提前数日预警台风洪水，航天净水与轻量太阳能材料技术亦直接服务地球偏远社区。",
      "usedIn": [
        "t2-tech-5"
      ]
    },
    {
      "id": "ex-16",
      "topic": "政府与法律",
      "title": "狱中电工/软件技能培训降低复犯率",
      "content": "在监狱开设电工、汽修或基础电脑培训并对接社会招聘，使刑满释放人员能够靠体面收入生活，大幅压低三年复犯率。",
      "usedIn": [
        "t2-gov-1"
      ]
    },
    {
      "id": "ex-17",
      "topic": "文化与传媒",
      "title": "短视频现场直击与 AI 伪造谣言并存",
      "content": "突发暴雨时社交短视频比传统电视台更早传出路况避险视频，但剪辑拼接或 AI 造假贴也常在数小时内误导大量网民。",
      "usedIn": [
        "t2-cul-1"
      ]
    },
    {
      "id": "ex-18",
      "topic": "社会与城市",
      "title": "城市公园降温防涝与棕地建高层公寓",
      "content": "林荫公园在酷夏明显缓解城市热岛并蓄滞暴雨，城市扩建住房应优先改造闲置老旧厂房而非填平街头绿地。",
      "usedIn": [
        "t2-soc-5"
      ]
    }
  ],
  "spellingBlacklist": [
    {
      "correct": "transportation",
      "typos": [
        "tranpotation",
        "transportaion",
        "transpotation"
      ],
      "note": "注意 r 与 s；不可数名词接单数动词"
    },
    {
      "correct": "cooperation",
      "typos": [
        "coopreation",
        "cooperaton",
        "co-opreation"
      ],
      "note": "oo-per-ation；不可数名词接单数动词"
    },
    {
      "correct": "manufacturing",
      "typos": [
        "menufacturing",
        "manufaturing"
      ],
      "note": "首音节 manu-，非 menu-"
    },
    {
      "correct": "emissions",
      "typos": [
        "emisssions",
        "emisions"
      ],
      "note": "emi-ss-ions（单 m 双 s），通常作复数"
    },
    {
      "correct": "friendly",
      "typos": [
        "friendlly",
        "freindly"
      ],
      "note": "单 l；environmentally friendly"
    },
    {
      "correct": "important",
      "typos": [
        "impportant",
        "improtant"
      ],
      "note": "单 p，-ant 结尾"
    },
    {
      "correct": "achievement",
      "typos": [
        "acheveiment",
        "achievment",
        "acheivement"
      ],
      "note": "i 在 e 前：achi-eve-ment"
    },
    {
      "correct": "character",
      "typos": [
        "charactor",
        "charcter"
      ],
      "note": "尾音节 -ter，非 -tor"
    },
    {
      "correct": "prefer",
      "typos": [
        "perfer",
        "preffer"
      ],
      "note": "pre-fer，非 per-fer"
    },
    {
      "correct": "advances",
      "typos": [
        "advences",
        "advancs"
      ],
      "note": "-ances 结尾，非 -ences"
    },
    {
      "correct": "environment",
      "typos": [
        "enviroment",
        "enviornment",
        "enviromental"
      ],
      "note": "en-viron-ment（注意 n 在 m 前，勿漏写 n）"
    },
    {
      "correct": "government",
      "typos": [
        "goverment",
        "governmet",
        "govenment"
      ],
      "note": "go-vern-ment（注意 rn 不能漏写 n）"
    }
  ],
  "vocab": [
    {
      "id": "v01",
      "word": "mitigate",
      "phonetic": "/ˈmɪtɪɡeɪt/",
      "pos": "v.",
      "meaning": "缓解，减轻（不良后果）",
      "example": "Strict emission standards can significantly mitigate urban air pollution.",
      "topic": "环境与交通",
      "mastery": 1
    },
    {
      "id": "v02",
      "word": "indispensable",
      "phonetic": "/ˌɪndɪˈspensəbl/",
      "pos": "adj.",
      "meaning": "不可或缺的",
      "example": "Public transport has become an indispensable component of modern cities.",
      "topic": "社会与城市",
      "mastery": 1
    },
    {
      "id": "v03",
      "word": "unprecedented",
      "phonetic": "/ʌnˈpresɪdentɪd/",
      "pos": "adj.",
      "meaning": "史无前例的，空前的",
      "example": "Automation is reshaping the labour market at an unprecedented pace.",
      "topic": "科技与未来",
      "mastery": 1
    },
    {
      "id": "v04",
      "word": "disproportionately",
      "phonetic": "/ˌdɪsprəˈpɔːrʃənətli/",
      "pos": "adv.",
      "meaning": "不成比例地，过度地",
      "example": "Rising housing costs disproportionately affect young graduates.",
      "topic": "社会与城市",
      "mastery": 0
    },
    {
      "id": "v05",
      "word": "detrimental",
      "phonetic": "/ˌdetrɪˈmentl/",
      "pos": "adj.",
      "meaning": "有害的，不利的",
      "example": "Excessive screen time is detrimental to teenagers’ sleep quality.",
      "topic": "健康与生活",
      "mastery": 1
    },
    {
      "id": "v06",
      "word": "plateau",
      "phonetic": "/plæˈtoʊ/",
      "pos": "v./n.",
      "meaning": "趋于平稳；高原期",
      "example": "Internet adoption reached a plateau of roughly 82% after 2020.",
      "topic": "小作文图表",
      "mastery": 1
    }
  ]
};
