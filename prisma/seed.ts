import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma=new PrismaClient();
const stageIds=["S01_NEW_LEAD","S02_QUALIFIED","S03_FIRST_MESSAGE_SENT","S04_NO_REPLY","S05_REPLIED","S06_SAMPLE_PERMISSION","S07_SAMPLE_SCREENSHOT_SENT","S08_SAMPLE_LINK_SENT","S09_NEED_IDENTIFIED","S10_PRICE_REQUESTED","S11_QUOTATION_SENT","S12_CONSIDERING","S13_DEPOSIT_RECEIVED","S14_BUILDING","S15_CUSTOMER_REVIEW","S16_BALANCE_PENDING","S17_DELIVERED","S18_WON","S19_LOST","S20_FOLLOW_UP_LATER","S21_DO_NOT_CONTACT"];
const stageNames=["新 Lead","已筛选","首条已发送","未回复","已回复","允许看样本","已发截图","已发样本链接","需求已确认","询问价格","报价已发送","考虑中","已收订金","制作中","顾客审阅","尾款待付","已交付","Won","Lost","Follow Up Later","Do Not Contact"];
const replyIds=["R01_PERMISSION_TO_VIEW","R02_POSITIVE_INTEREST","R03_ASK_PRICE","R04_ASK_DETAILS","R05_ALREADY_SOCIAL_MEDIA","R06_ALREADY_HAS_WEBSITE","R07_NO_CONTENT","R08_TOO_BUSY","R09_NOT_NOW","R10_NO_NEED","R11_ASK_LEAD_RESULT","R12_DISCOUNT_REQUEST","R13_ASK_SELF_EDIT","R14_ASK_TIMELINE","R15_ASK_PROOF","R16_ASK_MONTHLY_FEE","R17_ASK_WHAT_INCLUDED","R18_NEEDS_PARTNER_APPROVAL","R19_FOLLOW_UP_LATER","R20_CLEAR_REJECTION","R21_UNCLEAR_REPLY","R22_OTHER"];
const replyNames=["允许查看","正面兴趣","询问价格","询问详情","已有社媒","已有网站","没有内容","太忙","暂时不要","没有需要","询问 Lead 成效","要求折扣","询问自助编辑","询问时间","要求证明","询问月费","询问包含项目","需伙伴同意","稍后跟进","明确拒绝","不明确回复","其他"];
const specs=[
["INS-OPEN-HOOK-01","HOOK","开场 Hook","获得一个明确的 ABC 选择","我留意到你主要在社媒分享保险资讯，但新顾客要翻很多贴文才看懂你服务什么。我做的是 RM399 一次性的个人信任网页，把保障方向、你的介绍和联络入口整理在一页。你觉得目前更接近：\nA 想让新顾客更快了解你\nB 先看看成品例子\nC 暂时不需要"],
["INS-NR-D1-01","NR-D1","未回复 D1","确认对方是否愿意看例子","补充一张实际页面截图给你会比较直观。你想看：\nA 保险顾问版\nB 极简个人版\nC 先不用"],
["INS-NR-D3-01","NR-D3","未回复 D3","找出阻力点","我不想一直打扰，只确认一下：你暂时没回比较像是 A 忙，B 已有做法，还是 C 这件事不优先？"],
["INS-NR-D5-01","NR-D5","未回复 D5","礼貌结束 cold follow-up","最后留一句，这个网页是 RM399 一次性，不承诺带来 Lead，只负责让有兴趣的人更快理解并信任你。A 要样本，B 以后再说，C 不需要。"],
["INS-INTERACT-5H-01","INTERACT-5H","互动后 5 小时","承接互动并确认下一步","刚才你提到的点我记下了。下一步你想 A 看结构，B 看价格包含什么，还是 C 约时间再聊？"],
["INS-SAMPLE-PERMISSION-01","SAMPLE-PERMISSION","样本许可","取得发送样本的许可","我可以发一个保险顾问页面样本给你，不需要注册。A 发截图，B 发链接，C 先说明内容。"],
["INS-SAMPLE-SCREENSHOT-01","SAMPLE-SCREENSHOT","发送样本截图","让顾客选择感兴趣的部分","这是样本截图。你最想改善 A 第一印象，B 服务说明，还是 C WhatsApp 联络入口？"],
["INS-SAMPLE-LINK-01","SAMPLE-LINK","发送样本链接","让顾客浏览后给一个判断","这是样本链接。看完后回我 A 适合你，B 要调整方向，或 C 暂时不做。"],
["INS-DIAGNOSE-01","DIAGNOSE","诊断需求","确认唯一主要痛点","如果只先解决一项，你更在意 A 顾客不理解保障，B 不够信任，还是 C 联络流程太散？"],
["INS-PRICE-01","PRICE","说明价格","清楚说明 RM399 的边界","费用是 RM399 一次性，包含一页个人信任网页、手机版式和 WhatsApp 入口；不包含广告，也不承诺 Lead。A 看完整包含项目，B 看时间，C 暂不考虑。"],
["INS-OBJECTION-SOCIAL-01","OBJECTION-SOCIAL","已有社媒","区分网页和社媒角色","社媒适合持续发内容，网页负责把第一次认识你的人需要的资料集中起来，不是取代社媒。A 看组合方式，B 不需要。"],
["INS-OBJECTION-WEBSITE-01","OBJECTION-WEBSITE","已有网站","确认现有网站缺口","有网站就不一定要重做。我只想确认它在手机上是否能快速看到你的个人介绍、服务和 WhatsApp。A 一起检查，B 已经够用。"],
["INS-OBJECTION-NOCONTENT-01","OBJECTION-NOCONTENT","没有内容","降低内容门槛","不需要先准备一堆文章；姓名、服务方向、真实经历和联络方式就能开始。A 看资料清单，B 以后再说。"],
["INS-OBJECTION-BUSY-01","OBJECTION-BUSY","太忙","给低负担选择","明白，我可以把资料需求压到一张清单。A 发清单，B 下周再找你，C 不用跟进。"],
["INS-OBJECTION-NOTNOW-01","OBJECTION-NOTNOW","暂时不要","取得具体再联系时间","可以。你希望 A 下周，B 下个月，还是 C 不再跟进？"],
["INS-OBJECTION-LEAD-01","OBJECTION-LEAD","询问 Lead 成效","不做虚假承诺","这个网页不承诺带来 Lead；它改善的是已有兴趣的人查看资料和联系你的体验。A 仍想看，B 不适合。"],
["INS-OBJECTION-DISCOUNT-01","OBJECTION-DISCOUNT","折扣要求","守住 RM399 定价","RM399 是一次性固定范围，所以不靠删必要项目做低价。A 看包含项目，B 暂停。"],
["INS-OBJECTION-SELFEDIT-01","OBJECTION-SELFEDIT","自助编辑","说明维护方式","第一版由我整理上线；小文字修改可以集中处理。A 看修改范围，B 需要完全自助。"],
["INS-OBJECTION-TIMELINE-01","OBJECTION-TIMELINE","制作时间","确认启动条件","资料齐后才开始排制作，实际日期会在确认资料时写清楚。A 看资料清单，B 先不排。"],
["INS-OBJECTION-PROOF-01","OBJECTION-PROOF","要求证明","提供真实样本而非承诺","我能提供实际样本和页面结构，但不会拿未经证实的成交数字说服你。A 看样本，B 不需要。"],
["INS-OBJECTION-MONTHLY-01","OBJECTION-MONTHLY","月费疑问","说明一次性收费","RM399 是制作费，不收月费；域名或第三方服务若有费用会先说明。A 看明细，B 暂停。"],
["INS-OBJECTION-INCLUDED-01","OBJECTION-INCLUDED","包含项目","确认范围接受度","包含手机版单页、个人介绍、服务方向、信任内容与 WhatsApp 入口。A 接受，B 想调整，C 不需要。"],
["INS-OBJECTION-PARTNER-01","OBJECTION-PARTNER","伙伴批准","协助内部讨论","我可以给你一段简短范围说明，方便你转给伙伴，不用替我推销。A 发说明，B 之后再说。"],
["INS-QUOTE-FU-D1-01","QUOTE-FU-D1","报价后跟进","确认报价后的真实状态","昨天的 RM399 范围你看过后，更接近 A 可以开始，B 有一个疑问，还是 C 暂时不做？"],
["INS-CLOSE-FINAL-01","CLOSE-FINAL","最后确认","取得明确开始或停止","我需要一个明确决定才安排下一步：A 开始，B 指定日期再谈，C 停止跟进。"],
["INS-DEPOSIT-INSTRUCT-01","DEPOSIT-INSTRUCT","订金说明","给出清晰付款动作","确认开始后，我会发付款资料和资料清单。完成后回我付款截图即可。"],
["INS-COLLECT-INFO-01","COLLECT-INFO","收集资料","一次收齐制作资料","请按清单给我姓名、服务方向、经历、照片、联络方式和想强调的一点；不确定的可写待确认。"],
["INS-PREVIEW-01","PREVIEW","发送预览","收集一轮集中修改","这是预览链接。请一次回我 A 可通过，B 有文字修改，或 C 有结构问题。"],
["INS-BALANCE-01","BALANCE","收取尾款","完成付款与上线","修改确认完成。尾款处理后我会安排正式交付。A 已付，B 需要付款资料。"],
["INS-DELIVER-REVIEW-01","DELIVER-REVIEW","交付评价","取得真实使用反馈","页面已交付。实际看过手机版后，哪一部分最有帮助？有问题直接告诉我。"],
["INS-DELIVER-REFERRAL-01","DELIVER-REFERRAL","转介绍","自然询问合适转介绍","如果你身边刚好有顾问也需要整理个人资料页，可以把样本转给他；没有也没关系。"],
["INS-REACTIVATE-01","REACTIVATE","重新联系","在约定时间恢复对话","按你之前说的时间再联系。现在比较适合 A 继续看，B 再延后，还是 C 停止跟进？"]
] as const;

const choices=[{choice_id:"A",label:"继续下一步"},{choice_id:"B",label:"需要更多资料"},{choice_id:"C",label:"暂时不需要"}];
const transitions=[{customer_reply_type:"R02_POSITIVE_INTEREST",next_stage_id:"S05_REPLIED",next_message_id:"INS-SAMPLE-PERMISSION-01"},{customer_reply_type:"R03_ASK_PRICE",next_stage_id:"S10_PRICE_REQUESTED",next_message_id:"INS-PRICE-01"},{customer_reply_type:"R19_FOLLOW_UP_LATER",next_stage_id:"S20_FOLLOW_UP_LATER",next_message_id:"INS-REACTIVATE-01"},{customer_reply_type:"R20_CLEAR_REJECTION",next_stage_id:"S21_DO_NOT_CONTACT"},{customer_reply_type:"R22_OTHER",next_stage_id:"S05_REPLIED",next_message_id:"INS-DIAGNOSE-01"}];

async function main(){
  await prisma.segment.createMany({data:[{id:"insurance",name:"保险顾问",industryCode:"INS",active:true},{id:"property-rental",name:"租房顾问",industryCode:"PROP",active:true},{id:"renovation",name:"装修商",industryCode:"RENO",active:false}],skipDuplicates:true});
  for(let i=0;i<stageIds.length;i++)await prisma.stage.upsert({where:{id:stageIds[i]},update:{},create:{id:stageIds[i],code:i+1,name:stageNames[i],isTerminal:[18,19,21].includes(i+1),order:i+1}});
  for(let i=0;i<replyIds.length;i++)await prisma.replyCategory.upsert({where:{id:replyIds[i]},update:{},create:{id:replyIds[i],code:i+1,name:replyNames[i],meaning:replyNames[i]}});
  for(const [id,purpose,title,goal,body] of specs)await prisma.messageTemplate.upsert({where:{id},update:{},create:{id,segmentId:"insurance",industryCode:"INS",stageCode:purpose,purpose,version:1,revision:1,title,goal,body,choices,possibleTransitions:transitions}});
  if(process.env.SEED_ADMIN_EMAIL&&process.env.SEED_ADMIN_PASSWORD)await prisma.user.upsert({where:{email:process.env.SEED_ADMIN_EMAIL.toLowerCase()},update:{role:"admin"},create:{email:process.env.SEED_ADMIN_EMAIL.toLowerCase(),passwordHash:await hash(process.env.SEED_ADMIN_PASSWORD,12),role:"admin"}});
}
main().finally(()=>prisma.$disconnect());
