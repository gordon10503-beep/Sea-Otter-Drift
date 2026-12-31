import {readText,writeText} from './saves.js?v=82'

// Stable page IDs, independent of collection order and the English copy.
export const stories={
 pier:["渡輪碼頭","清晨的渡輪還是會吵醒整個海灣。那幾年，水底的收音器聽到的叫聲越來越少。研究員把那段日子叫做「大沉寂」。最後一艘調查船再也沒有回來。","游到 Ferry Pier 碼頭。看看哪種船從時間表上消失了。"],
 quay:["北碼頭","昔日的船廠成了魚市場。最後一批調查員在鐘樓外留下了幾株小苗。每逢星期五，仍有魚販提着水壺，乘升降機上去澆水。","去 North Quay 的摩天輪附近找舊船廠。"],
 gate:["燈籠鳥居","來自日本北部的家庭，在港口通往大海的地方建了這座朱紅色鳥居。以前，歸航的船都會在這裏停一停。","游過 Lantern Strait 海峽的紅色鳥居。"],
 clock:["鐘匠的字條","「讓港口的大鐘繼續走吧。就算最後一班渡輪開走了，總有人想知道甚麼時候該回來。」","到 North Quay 聽聽老鐘的聲音。"],
 lamps:["航燈維修牌","「請保留原來的燈。就算泥沙蓋住了螢幕，領航員還能跟着下一圈光前進。」牌上刻着一片漂流的葉子。","在 Ferry Cove 南面第一排水下航燈旁潛水。"],
 berth:["漂流計劃・三號泊位","「調查船已過了回航時間。請保持引航燈亮着。」繫船的地方也刻着那片葉子。紀錄簿的最後一頁不見了。","在潛艇原來停靠的地方潛到三米以下。"],
 kelp:["海帶林下","小魚躲在葉片之間。海膽愛吃海帶，海獺吃掉一部分海膽，幼嫩的海帶就有空間生長。","游到 Ferry Cove 東面的海帶林下。"],
 coral:["海扇林","原來動物也能長成一片森林。仔細看看燈光之間那些像扇子一樣分枝的珊瑚。","在水下航燈之間找扇形的珊瑚。"],
 token:["黃銅船票","磨平了的一面是鳥居，另一面是北碼頭的摩天輪。從前只要一枚代幣，就能搭船走完全程。","在燈籠鳥居北面的海床找找。"],
 receiver:["遺失的水下接收器","沙子從喇叭裏流出來。三格綠燈忽明忽暗，指向藍色水道裏潛艇從前停靠的地方。","到 Wreck Reef 沉船南面找橙色箱子。"],
 tape:["漂流計劃・六號錄音帶","三聲訊號，音調一聲比一聲高。接着傳來第四聲回應。「讓舊航道的燈亮着。就算失去聯絡，她還是認得回家的路。」","到潛艇舊泊位的西南面，在有條紋的錄音機旁使用接收器。"],
 gift:["扇貝殼","又多了一件收藏。要是有潛水員追着你，送他一枚貝殼，說不定他會放你走。","游過橙色扇貝，收下貝殼。"],
 fronds:["多一點陽光","吃海帶的海膽少了，新葉便能在剩下的海膽旁長出來。在大自然要等好幾個星期，這個海灣只要幾秒。","在北面的海帶林撿起發光的紫海膽，浮上水面敲開。"],
 shelter:["南面的海帶林","新葉讓水流慢下來，小魚也有了藏身之處。海水要夠清涼、夠清澈，海帶才長得好。","到 Kelp Forest 南面找海膽吃。"],
 return:["大家都有地方住","八道橙色的身影穿過海帶。新葉底下，第一隻海膽也快爬回來了。","等海帶長到水面，再潛到金色魚群中。"],
 raft:["海帶被子","潮水拉着葉尖。我把一片海帶往肚子繞一圈，就可以閉上眼睛了。讓小魚幫我放哨吧。","到長好的海帶林上方，在葉片之間仰浮一會。"],
 listening:["聆聽浮標","兩段錄音相隔好幾年。舊錄音裏是渡輪的轟鳴，新錄音裏卻有一聲回應。旁邊有句鉛筆字：「只數從這裏看得見的海獺。」","在海帶林東面的條紋浮標旁浮上水面，記下海獺數目。"],
 rollcall:["誰回來了？","紀錄簿上多了一行字。「潮水不同，身邊的朋友也不同。昨天還在浮台下睡覺的小海獺，今天已游到水道中央了。」","游開十米，呼喚附近的海獺，再回來數一次。自己回來也可以。"],
 hana:["阿花的空架子","「爸爸教我數海帶葉之間的小鼻子。有一年冬天，我每一頁都寫了零。後來海膽把灣裏的海帶吃光了。每到春天，我還是會把曬架拿出來。」","到燈籠鳥居西面的木碼頭找阿花（Hana）。"],
 nagi:["第一條絲帶","一小片海帶接住了陽光。阿花把第一條綠絲帶繫在舊曬架上。岸邊還有好多根空竹竿。","到阿花的碼頭東面潛水，撿起發光的海膽，在水面敲開。"],
 winter:["冰上的小窗","阿花的冬日筆記：「爸爸每天早上都在冰面畫一個圈。圈裏有兩個鼻子，後來只剩一個。再後來，我讓那個圈空了好多年。」今天，一隻濕漉漉的小爪把鉛筆畫抹花了。","下雪時到鳥居外破冰。衝刺可撞破薄冰，厚冰要敲兩下。"],
 riverFriends:["看尾巴認一認","喬說：「你是海獺，尾巴短而扁，常仰着吃東西。里德和皮普是北美水獺（河獺），尾巴長而漸尖。牠們也會到海裏玩！」","越過 Windward Point 往東，到 Cedar Inlet 的木碼頭找喬（Jo）。"],
 leafRun:["三片葉子","皮普帶了一片葉子回碼頭。里德帶了兩片。你帶了一塊石頭。這一回，大家都不知道該拿它怎麼辦。","在喬西面的兩隻北美水獺旁呼喚。跟里德和皮普游出去，再沿金色葉子回家。"],
 cedarSign:["水簾背後","舊雪松木板上刻着一隻海獺和一隻北美水獺。海獺仰着身子，肚子上舉着石頭。北美水獺拖着長尾巴游過。兩個鼻子都被摸得滑溜溜的。","逆流游過有屋頂的橋。瀑布後面藏着甚麼？"],
 starter:["琥珀色的守候","燈箱裏的紙條寫着：「給最後一艘船留一盞燈。」燈泡還亮得起來。窗台上的兩個搪瓷杯，盛着整個冬天的雨。","到海灣西北的 Breakwater Station，拉一下東端的橙色拉環。"],
 hydrophone:["網裏的聲音","漂流計劃・野外紀錄第十七頁。「屋頂又響了一整夜的腳步聲。今天我們把收音器放進水裏，最先聽到的，竟是石頭輕敲梯子的聲音。」","在西面的梯子旁下潛四米。破網下是有條紋的收音設備。"],
 stowaways:["兩位小乘客","兩隻木雕海獺擠在船頭。有人一次又一次替牠們補畫鬍鬚。座位下有一行小孩的字：「一隻送給最後見到的海獺，一隻送給下一隻。」","到 Ferry Cove 東南面，游到吊起的小船下。若船已下水，就到船廠西南面找。"],
 mica:["她自己的光","漁網浮走了。小潛艇停在原地，眨了眨燈。鐵鏽之下，孩子曾在船身寫上 MICA。她打開自己的燈，又出發巡邏了。","沿海灣西南面的條紋鐘繩下潛，跟着藍燈向東找小潛艇。"],
 deepLog:["最後一班崗","漂流計劃・最後一班崗。「接我們的船來了。我把米卡的頻道留着。要是聽見兩聲輕敲，就多留一會吧。從前總有人回應她。」","沿琥珀色燈光向南游，到大圓窗下啟動接收器。"],
 bloom:["一海星光","從上面看，舊海圖上甚麼也沒有。從下面看，卻是滿窗星星。微光從一株海筆傳到下一株，直到洞外。","跟着紫燈往西，游過兩座拱門，在透明的櫛水母旁呼喚。"],
 wreckPot:["漁網裏的門","一條隆頭魚側過身，猶豫了一下，突然從打開的門竄了出去。又有兩條跟着牠。船早已離開，這個舊漁籠卻一直在捉魚。","到 Wreck Reef 下潛十三米，從南面靠近金色扣子，按住敲擊。留意潛水員。"],
 inletPot:["不見了的浮標","三道漆環，跟喬的碼頭旁那些浮標一樣。從上面看，繩子好像甚麼也沒綁着。最後一條銀色尾巴游進了水流裏。","到 Cedar Inlet 下潛十四米，從南面靠近金色扣子，按住敲擊。留意潛水員。"],
 deepPot:["點算之後","調查牌上寫着「數完放生」。有人把日期劃掉了兩次。小魚終於可以一起回家了。","到 Starfall Deep 下潛三十五米，從南面靠近金色扣子，按住敲擊。留意潛水員。"],
 resting:["兩個位置","矮碼頭上有三盞沒亮的燈。一個小爪印挨着一個大爪印。我在海帶裏翻身休息，身旁也立刻有誰翻了個身。","越過 Driftwood Keys 往南，在小屋外的環形海帶林裏仰浮。"],
 octopus:["八隻手","一隻北太平洋巨型章魚搬進了舊潛水頭盔。我揮揮手，一條長腕伸出來，又整整齊齊地收回頭盔邊緣。","在沉船漁籠西面的黃銅潛水頭盔旁呼喚。留意小窗。"],
 seal:["好奇的鄰居","我示範怎樣仰浮。那隻有斑點的港海豹卻直直地浮着，鼻子朝天，盯着我的石頭。我歪了歪頭，牠也跟着歪頭。","到海灣漁籠東面的水面呼喚，等港海豹探頭。"],
 skate:["黑暗中的雙翼","兩顆星從黑暗裏滑出來。接着，一邊翅膀抬起，我才看清整條鰩魚滑過海扇。那兩個光點騙了我，牠真正的眼睛靠得近多了。","在調查籠南面下潛，到橙色扇形珊瑚旁呼喚，找兩個淡色斑點。"],
 homecoming:["終於有了回音","漂流計劃・新錄音。三下小水聲。小海獺的叫聲蓋過了我的聲音。然後，深處傳來兩下輕敲。舊表格上，「最後目擊」旁邊還有位置寫下「今天」。","三盞燈都亮起後，回到 Resting Cove 的海帶圈裏呼喚。"]
}
const words=new Map(Object.entries({
 'Puffin':'海鸚','Sea star':'海星','Roll up net':'捲起漁網','Untangle buoy':'解開浮標繩','Wave at anemones':'向海葵揮手',
 'They tuck in their tentacles, then open again.':'海葵縮起觸手，又慢慢張開了。',
 'The old fishing net rolls away. Look behind it!':'舊漁網捲起來了，快看後面！',
 'The line is clear. Dive with the puffin!':'繩子解開了，跟海鸚一起潛水吧！',
 'Star Garden · Dive to 14 m':'海星花園・下潛十四米',
 'Swim to the red buoy at the surface':'游到水面的紅色浮標旁',
 "Turn red valve":"轉動紅色閥門",
 "Ring ship bell":"敲船鐘",
 "The grate lifts. Three little crabs slip out.":"鐵閘升起，三隻小螃蟹溜了出來。",
 "The crew rang this bell before opening the city drains.":"每次打開城裏的排水閘前，船員都會先敲響這個鐘。",
 "Old Drain · Dive to 15 m":"舊排水道・下潛十五米",
 "Follow the blue lamps to the red valve":"跟着藍燈找紅色閥門",
 "Ⅱ Pause":"Ⅱ 暫停",
 "▶ Play":"▶ 播放",
 "↑ Rise":"↑ 上浮",
 "↓ Dive":"↓ 下潛",
 "Drag to look · Reset to orbit":"拖曳環視・重設後環繞拍攝",
 "Adjust":"調整",
 "Retry PNG":"重試儲存",
 "Family":"家人",
 "Seal":"海豹",
 "Skate":"鰩魚",
 "Octopus":"章魚",
 "Talk to Jo":"跟喬聊天",
 "Read carving":"看木雕",
 "Jo · “A long, pointed tail? That’s a river otter. Yours is short and flat.”":"喬：「你是海獺，尾巴短而扁。里德和皮普是北美水獺（河獺），尾巴長，末端漸尖。」",
 "Jo · “River otters swim in salt water too. Watch how Reed stays belly down.”":"喬：「北美水獺也會游到海裏。看，里德游泳時肚子朝下。」",
 "Jo · “Sea otters often float on their backs to eat. You even have a table on your tummy.”":"喬：「海獺常常仰着吃東西。你的肚子就是一張小餐桌。」",
 "Jo · “Silver bib? Reed. Cinnamon coat? Pip. Try calling them by the leaves.”":"喬：「胸前銀白的是里德，肉桂色的是皮普。到葉子旁呼喚牠們吧。」",
 "Reed and Pip stay for a photo.":"兩隻北美水獺停下來等你拍照。",
 "Call to play with Reed & Pip":"呼喚北美水獺里德和皮普",
 "Talk to Ren":"跟阿蓮（Ren）聊天",
 "Talk to Hana":"跟阿花聊天",
 "Ren · “See the young fish hiding in those blades?”":"阿蓮（Ren）：「看見小魚躲在葉片之間嗎？」",
 "Ren · “When the kelp went, the little fish lost their hiding place.”":"阿蓮（Ren）：「海帶消失後，小魚就沒地方躲了。」",
 "Hana has a story for your journal.":"阿花有個故事，記進日誌吧。",
 "Hana · “I wrote one in my book today. That was you.”":"阿花：「今天我在簿上寫了一。那就是你啊。」",
 "Hana · “Look east. The shoots are coming up!”":"阿花：「看看東面，海帶長出新芽了！」",
 "Hana · “Dive by the glowing urchin east of my pier.”":"阿花：「到我碼頭東面，在發光的海膽旁潛水吧。」",
 "Spin the wheel":"轉動摩天輪",
 "Check on operator":"問問職員",
 "One express ride coming up!":"坐穩了，要加速了！",
 "Pose for a photo":"擺姿勢拍照",
 "Hold still, little star!":"小明星，別動啊！",
 "Splash the angler":"向釣魚的人潑水",
 "That was my good hat!":"那是我最喜歡的帽子啊！",
 "Beg for a snack":"討小食",
 "Fresh sardines for my best customer!":"新鮮沙甸魚，留給我最好的客人！",
 "A shell for the cutest customer!":"送一枚貝殼給最可愛的客人！",
 "Salute the crew":"向船員敬禮",
 "Permission to float granted!":"准許你仰浮！",
 "Wave up at the bridge":"向橋上揮手",
 "Look, an otter!":"看，有隻海獺！",
 "Distract the surfer":"引開滑板手注意",
 "Wait, is that a pup?":"咦，那是小海獺嗎？",
 "The wheel is out of service!":"摩天輪停開了！",
 "Grab the board! 8 s":"快搶滑板！還有八秒",
 "The group is free to roam.":"同伴們自由活動去了。",
 "Tug starter ring":"拉啟動環",
 "Free hydrophone":"解開水下收音器",
 "Ping the bay":"向海灣發訊號",
 "A distant echo.":"遠處傳來回音。",
 "Breakwater Station is listening again.":"防波堤站又能聽見海裏的聲音了。",
 "Lights on! Dive by the west ladder.":"燈亮了！在西面的梯子旁潛水。",
 "Net free! Try the orange ring above.":"漁網解開了！試拉上面的橙色環。",
 "A wave of light runs through the sea pens.":"微光在一株株海筆之間傳開。",
 "Two taps back! The survey lamp is online on both submarines.":"兩聲回應！兩艘潛艇的探照燈都亮了。",
 "The net lifts. Mica is swimming again!":"網浮起來了，米卡又能游了！",
 "Last watch · “I left Mica’s channel open. Listen for two taps.”":"最後一班崗：「米卡的頻道還開着。仔細聽，有兩聲輕敲。」",
 "Starfall Deep · Follow the bell line to 30 m":"沿着鐘繩下潛三十米",
 "Blue · Sub     Gold · Receiver     Violet · Grotto":"藍燈找潛艇・金燈找接收器・紫燈找洞穴",
 "Starfall current · Steer aside to leave":"星落洋流・轉向即可離開",
 "Call beside the old survey gear":"在舊調查設備旁呼喚",
 "The seabed crawler · Its track snapped on the way home.":"海床探測車・回家途中，履帶斷了。",
 "The listening dish · Still pointed toward the bell.":"集音碟・仍然朝着鐘的方向。",
 "The survey glider · A final ping from the broken wing.":"水下滑翔機・折斷的機翼傳來最後一聲訊號。",
 "Last stop, Fish Market. The tracks used to end above the waves.":"尾站，魚市場。從前，路軌的盡頭還在水面上。",
 "A delivery for the smallest customer.":"最小的客人，你的貨到了。",
 "A shell gift from the night shift.":"夜班工人送你一枚貝殼。",
 "Paws full! Leave one for the next swimmer.":"小爪拿滿了！留給下一位吧。",
 "Below the market · Follow the rails down":"市場下方・沿着路軌下潛",
 "Swim under the yellow crane":"游到黃色吊臂下方",
 "Swim closer to the basket":"游近吊籃一點",
 "Three little crabs wave back.":"三隻小螃蟹揮揮鉗子。",
 "Call to the shore crabs":"呼喚岸邊的螃蟹",
 "High tide · Watch the anemones":"漲潮了・看看海葵",
 "Low tide · Look for sea stars":"退潮了・找找海星",
 "Flood":"漲潮",
 "Ebb":"退潮",
 "North":"向北",
 "South":"向南",
 "Swim to leave":"游動離開",
 "Float to ride":"仰浮順流漂",
 "One arm lifts. Seven stay very still.":"一條腕舉起來，另外七條一動也不動。",
 "A spotted nose rises to meet yours.":"斑點小鼻子浮上來，湊近你的鼻子。",
 "The skate banks over the new sea fans.":"鰩魚側身滑過新長出的海扇。",
 "A quiet place to float. Call to gather the family.":"靜靜仰浮，呼喚家人來相聚。",
 "Two taps back. The cove is full of voices!":"兩聲輕敲回應了你。海灣又熱鬧起來了！",
 "Float in the kelp, then Call again.":"在海帶間仰浮，再呼喚一次。",
 "Change garland":"換花環",
 "Change again to cycle":"再按一次換款式",
 "Float in the ring · Decorate by the west post":"圈內仰浮・西面木柱可以掛花環",
 "Gather an orange shell on the seabed first.":"先到海床撿一枚橙色貝殼。",
 "Swim into view within 5 m of the diver.":"游到潛水員看得到的五米範圍內。",
 "Surface so the patrol can see you.":"浮上水面，讓巡邏隊看見你。",
 "Let the patrol come within 10 m.":"等巡邏艇靠近至十米內。",
 "Swim into view so the captain can see you.":"游到船長看得到的地方。",
 "Sightseeing · F to hop off":"潛艇觀光・按 F 離開",
 "The diver waves back · +1 shell gift":"潛水員向你揮手・貝殼 +1",
 "The diver waves back!":"潛水員也向你揮手！",
 "Kelp bed urchin +10 · Rise to eat":"海膽 +10・浮上水面享用",
 "Urchin collected  +10   ·   Rise to crack it":"海膽 +10・浮上水面敲開",
 "Metal carries underwater. Divers heard that!":"敲金屬的聲音傳得遠，潛水員聽見了！",
 "Hold Knock or K":"按住敲擊或 K",
 "Your friends are helping!":"同伴來幫忙了！",
 "Haj heard the bell!":"小鯊魚聽見鐘聲了！",
 "Yep. Still a rock.":"嗯，還是石頭。",
 "You started a squeak choir.":"你組成了一隊吱吱合唱團。",
 "A very small percussionist.":"小小敲擊樂手。",
 "Dinner! +40 · Watch the kelp grow below":"開飯！+40・看看下面的海帶",
 "Cracked and eaten! +40":"敲開吃掉了！+40",
 "Fish have returned · Float above the canopy":"小魚回來了・到海帶上方仰浮",
 "BZZZT! Dive below 5 m.":"有電！快潛到五米以下。",
 "Submarine online · Follow the marker to ride · +300 bonus":"潛艇啟動了・跟着標記乘搭・獎勵 +300",
 "Back at Ferry Cove":"已返回渡輪灣",
 "Face the pursuer":"轉向追兵",
 "Discoveries reset. Swim back to a site to start again.":"探索紀錄已清除。回到原地就能再次探索。",
 "Riding the swell!  +24%":"順浪衝刺！+24%",
 "Everyone nearby is already following.":"附近的海獺都已經跟着你了。",
 "Try floating together in open water.":"到開闊水面一起仰浮吧。",
 "Stone equipped":"已拿着石頭",
 "No stone":"沒有石頭",
 "Caught! Dash and Knock locked. Dive to the turquoise stone.":"被捉了！暫時不能衝刺和敲擊。下潛找藍綠色石頭。",
 "Perfect fit! Dash and Knock restored.":"剛剛好！可以衝刺和敲擊了。",
 "Clean getaway!":"成功溜走！",
 "Hey! Come back with my board!":"喂！把滑板還給我！",
 "Borrowed the powerboard!":"借到動力滑板了！",
 "Float in the kelp ring":"在海帶圈中仰浮",
 "Call for a family photo":"呼喚家人一起合照",
 "Change the garland at the west post":"到西面木柱換花環",
 "Sound off":"已靜音",
 "The same ferry hum. A low call, then two higher replies.":"同樣的渡輪聲。一聲低鳴後，傳來兩聲較高的回應。",
 "A ferry propeller, a single test ping, then only water.":"渡輪的螺旋槳聲，一聲測試訊號，然後只剩下水聲。",
 "The captain saw that.":"船長看見了！",
 "Wake-up call!":"起床啦！",
 "The wreck still has a bell.":"沉船上的鐘還在。",
 "The sea knocks back.":"大海也敲了一下。",
 "One very startled bubble.":"嚇壞了一顆泡泡。",
 "You have been squeaked at.":"牠向你吱了一聲。",
 "That was fresh paint!":"才剛塗好油漆啊！",
 "Nobody’s home.":"沒人在家。",
 "Return to sender.":"彈回來了。",
 "Going up?":"上樓嗎？",
 "The ferry answers!":"渡輪回應你了！",
 "You found more sand.":"又找到沙了。",
 "Still a rock.":"還是石頭。",
 "The starfish gives it five stars.":"海星給你五星好評。",
 "The kelp waves back.":"海帶也向你揮手。",
 "A very spiky coconut.":"一顆長滿刺的椰子。",
 "Sounds like the ocean.":"聽見海浪聲了。",
 "The fish have left the chat.":"魚群已離開聊天室。",
 'A storm scattered my family. I drifted alone all night.':'風暴把我們一家沖散了。整個晚上，只有我在海上漂。',
 'By dawn the current had carried me here. I swam between the red posts.':'天亮時，洋流把我帶到這裏。我從兩根紅柱之間游過。',
 'Hana had counted otters from this pier for years. Page after page of zeros.':'多年來，阿花一直在這碼頭數海獺。一頁又一頁，寫的全是零。',
 '“One. The first sea otter back in these islands.”':'「一隻。群島迎來了第一隻回家的海獺。」',
 'Others followed me through the gate.':'後來，同伴也跟着我游過了鳥居。','Skip ⏭':'略過 ⏭',
 'Restore a Kelp Forest bed or open the wreck pot.':'讓一片海帶林重新長出來，或打開沉船旁的漁籠。',
 'Finish the leaf swim with Reed and Pip or open the inlet trap.':'跟里德和皮普游完葉子路線，或打開海灣裏的漁籠。',
 'Wake Mica and the receiver or open the survey cage.':'啟動米卡和接收器，或打開調查籠。',
 'Ride a powerboard':'騎動力滑板','Distract a surfer and sneak aboard':'分散滑板手的注意力，偷偷上板','Interact with someone on shore':'跟岸上的人互動','Scratch the ferry and crack a wall':'刮花渡輪，敲裂牆壁','Slip under Canal Bridge during a chase':'被追捕時游過運河橋底','Ring the five outer buoys':'敲響外海五個浮標的鐘','Get forgiven by the patrol':'讓巡邏隊原諒你','Lose the patrol':'甩掉巡邏隊','Offer a shell to a diver':'送貝殼給潛水員','Call a local otter to join you':'呼喚附近的海獺加入',
 'Wait':'稍等','Fast':'高速','Dash!':'衝刺！','Patrol':'巡邏艇','Diver':'潛水員','Search':'搜索中','Hiding':'躲藏中','Boxed':'被包圍','Spotted':'被發現','Boost':'加速','Chase':'追捕中','Incoming':'靠近中',
 'Hold Dive to find the urchin below':'按住下潛，找下方的海膽','Hold Knock':'按住敲擊','Float to wrap up in kelp':'仰浮，裹上海帶','Urchin in paw   ·   Hold Rise to surface':'抓住海膽了・按住上浮回到水面',
 'Lift ferry token':'撿起船票','Fetch receiver':'取回接收器','Play survey tape':'播放錄音','Inspect recorder':'查看錄音機','Free Mica':'救出米卡','Wake receiver':'啟動接收器','Replay last watch':'重播最後一班崗',
 'Settings':'設定','Bay map':'海灣地圖','Missions':'探索','Camera':'拍照','Photo mode':'拍照模式',
 'Weather':'天氣','Auto':'自動','Clear':'晴天','Rain':'下雨','Storm':'暴風雨','Fog':'大霧','Snow':'下雪',
 'Auto changes the sky as you swim.':'自動模式會隨時間轉變天氣。',
 'Look sensitivity':'鏡頭靈敏度','Pinch & scroll':'雙指與滾輪縮放','Swipe right to look left':'左右反轉',
 'Smooth dragging':'平滑轉動','Look up or down to steer underwater':'潛水時跟着鏡頭升降','Auto-turn for Float & patrol':'仰浮及追捕時自動轉向',
 'Zoom out for friends':'有同伴時自動拉遠','Dash field of view effect':'衝刺視野效果','Reset camera':'重設鏡頭','Return to start':'返回起點',
 'Naughtiness':'頑皮值','Shell gifts':'貝殼禮物','Call':'呼喚','Roam':'解散','Float':'仰浮','Swim':'游泳','Rise':'上浮','Dive':'下潛','Knock':'敲擊','Dash':'衝刺','Sprint':'加速','Plead':'求情','Bribe':'送貝殼',
 'Hold paws':'牽手','Let go':'鬆手','Set down':'放下','Cuddle':'抱抱','Wave to diver':'向潛水員揮手','Hop off':'下船','Ride submarine':'乘潛艇','Jump off':'跳下','Ride powerboard':'騎滑板','Steal board':'搶滑板','Sneak aboard':'偷偷上板',
 'Gather bed urchin   +10':'撿海膽 +10','Gather urchin   +10':'撿海膽 +10','Crack & eat   +40':'敲開吃掉 +40',
 'Surface':'水面','Storm · Dash east':'風暴・向東衝刺','Thick · Knock ×2':'厚冰・敲兩下','Thin · Dash':'薄冰・衝刺','Knock again':'再敲一下',
 'Hold Dive to find the urchin just below you':'按住下潛，找找身下的海膽',
 'Call nearby otters for a swim boost.':'呼喚附近的海獺，結伴游得更快。','Following':'跟隨中','Roaming':'自由活動',
 'You':'你','Captain':'船長','Backup':'支援艇','Submarine':'潛艇','Powerboard':'動力滑板','Bell buoy':'鐘形浮標','Shell':'貝殼','Urchin':'海膽','Stone':'石頭',
 'Puddle pup':'水窪小海獺','Pier prankster':'碼頭搗蛋鬼','Board bandit':'滑板大盜','Cove outlaw':'海灣大盜','Most wanted':'頭號通緝犯','Bay legend':'海灣傳奇','Public otter no. 1':'頭號頑皮海獺','Next':'下一級','Top rank':'最高級','Three launches on duty.':'三艘巡邏艇出動了。',
 'Places':'地點','Otters':'海獺','Forage':'覓食','Trails':'路線','Whole bay':'全圖','Route':'路線總覽','Find me':'定位','Recenter':'置中','Tap a name or symbol to track it.':'點地名或圖示開始追蹤。','Nagi Village · Local map':'凪村地圖',
 'Wildlife':'野生動物','History':'歷史','Nature':'自然','Finds':'拾遺','Field journal':'海獺日誌','Explore':'探索','Journal':'日誌','New discovery':'新發現','Read':'閱讀','Track ↗':'追蹤 ↗','Collect':'收錄',
 'Follow a lead to add notes here.':'沿着線索探索，把發現收進日誌。','All trails explored. Collect any remaining pages above or revisit your journal.':'全部路線都探索過了。看看上面還有沒有未收錄的日誌吧。',
 'New notes are available this session only.':'新紀錄只能保留至本次遊戲結束。',
 'Lost fishing gear':'遺失的漁具','The lost crossing':'消失的渡船線','Project Drift':'漂流計劃','A forest returns':'海帶林回來了','Along the shore':'沿岸漫遊','Project Drift · Fieldwork':'漂流計劃・實地調查',
 'Sea otter · Short, flat tail. Often rests belly up.':'海獺・尾巴短而扁，休息時常常肚子朝上。','North American river otter · Long tapered tail. Swims belly down.':'北美水獺（河獺）・長尾漸尖，常俯身游泳。','Switch to river otter':'切換至北美水獺','Switch to sea otter':'切換至海獺',
 'See the old reef':'看以前的礁石','See the return':'看復甦後的景色','Back to the seal':'看海豹','See Hana’s old photo':'看阿花的舊照片','Back to the landing':'回到碼頭','Hana’s childhood · Two full racks and three otters':'阿花小時候・兩個曬滿海帶的架子和三隻海獺','The return · Kelp on the eastern rack':'歸來・東面的架上有海帶了','The silence · Both racks empty':'大沉寂・兩個空架子',
 '▶ Archive · 1987':'▶ 舊錄音・1987','▶ Recent · 2026':'▶ 新錄音・2026','A local sighting. Swim 10 m away and return to count again.':'附近的觀察紀錄。游開十米再回來，就能重新點算。',
 'Mischief list':'惡作劇清單','Map & navigation':'地圖與導航','Patrol & forgiveness':'如何擺脫追捕','Sounds & foraging':'聲音與覓食','Controls':'操作方法','Rebuild docks & traps':'重建碼頭與漁籠','Rebuild wrecks next visit':'下次重建殘骸','Repair the harbour and ferry':'修復港口與渡輪',
 '2.6 · Hana’s album. Track Hana to the old drying racks west of Lantern Gate.':'阿花的相簿・到鳥居西面的舊曬架找阿花。',
 'Replay opening · The first return':'重播開場・首次歸來','Replay submarine awakening':'重播潛艇甦醒','Prank call the patrol · +5':'打電話捉弄巡邏隊 +5',
 'Lower basket':'放下吊籃','Take shell':'拿貝殼','Ring fare bell':'敲響車鈴','Lift cargo door':'拉起貨櫃門','Turn the capstan':'轉動絞盤','Ping hydrophone':'啟動水下收音器','A little flipper waves back.':'小鯨魚揮動胸鰭，跟你打招呼。','The cable runs west. Two voices answer.':'電纜通往西面。兩把聲音回應了。','The old drum turns. Mussels hitch a ride.':'老絞盤轉起來，青口也跟着兜風。','Streetcar wheels. This delivery missed the last train.':'電車的車輪。這批貨趕不上尾班車。',
 'Debug':'除錯','Reset all discoveries?':'清除所有探索紀錄？','Cancel':'取消','Reset discoveries':'清除探索紀錄',
 'Clear this browser’s journal and buoy readings, restore story finds and restart kelp growth. Your points, gear, shell gifts, damage, submarine and settings stay as they are.':'清除這個瀏覽器裏的日誌和浮標紀錄，重置故事物品和海帶生長進度。分數、裝備、貝殼、破壞紀錄、潛艇和設定不變。',
 'Back to swim':'返回游泳','Distance':'距離','Height':'高度','Pan':'平移','Zoom':'縮放','Blur':'背景模糊','Focus':'對焦','Reset view':'重設視角','Save PNG':'儲存相片','Drag to orbit · Move to fly':'拖曳轉動鏡頭・用搖桿移動'
}))
const slot='otter-language-v1'
let zh=readText(slot)==='zh-Hant'
export function translate(value){
 if(!zh||typeof value!=='string')return value
 if(words.has(value))return words.get(value)
 if(/^\d+(\.\d+)? m deep$/.test(value))return '水深 '+value.slice(0,-7)+' 米'
 const companion=value.match(/^(Swimming over|Following|Roaming) sea otter( pup)?$/)
 if(companion)return (companion[2]?'小海獺':'海獺')+'・'+(companion[1]==='Swimming over'?'游過來了':translate(companion[1]))
 const patrol=value.match(/^(Second|Third) patrol at ([\d,]+)/)
 if(patrol)return '頑皮值達 '+patrol[2]+' 時派出第'+(patrol[1]==='Second'?'二':'三')+'艘巡邏艇'
 const score=value.match(/^(\d+) (collection pts|shells|cracked|ferry taps)$/)
 if(score)return score[1]+' '+({'collection pts':'收藏分',shells:'枚貝殼',cracked:'隻海膽','ferry taps':'次敲船'})[score[2]]
 const group=value.match(/^(\d+) friends?$/)
 if(group)return group[1]+' 隻海獺同伴'
 const seen=value.match(/^Within 8 m · (\d+) otters? including you(?: · Previously (\d+))?$/)
 if(seen)return '八米內有 '+seen[1]+' 隻海獺（包括你）'+(seen[2]?'，上次 '+seen[2]+' 隻':'')
 if(value.includes(' · '))return value.split(' · ').map(v=>translate(v.trim())).join(' · ')
 const quote=value.match(/^“([^”]+)”(.*)$/)
 if(quote)return '「'+translate(quote[1])+'」'+translate(quote[2].trim())
 const reward=value.match(/^(.*?)\s*\+(\d+)( collection)?$/)
 if(reward)return translate(reward[1])+' +'+reward[2]+(reward[3]?' 收藏分':'')
 const count=value.match(/^([\d,]+) (?:otters? swimming over|Naughtiness)$/)
 if(count)return count[1]+(value.endsWith('Naughtiness')?' 頑皮值':' 隻海獺正游過來')
 const far=value.match(/^No otters within (\d+) m\.$/)
 if(far)return far[1]+' 米內沒有海獺'
 const shells=value.match(/^(\d+\/\d+) shell gifts$/)
 if(shells)return '貝殼 '+shells[1]
 return value
}

// Translate only text nodes. Leave element identity, input values, SVG, and game IDs intact.
export function language(entries){
 if(!document.querySelectorAll||typeof MutationObserver==='undefined')return
 for(const e of entries){
  const story=stories[e.id]
  if(!story)continue
  words.set(e.title,story[0]);words.set(e.text,story[1])
  if(e.goal)words.set(e.goal,story[2])
 }
 const originals=new WeakMap()
 function render(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let node
  while((node=walker.nextNode())){
   if(node.parentElement.closest('svg,option,[data-language],[data-guide],#location,#destination,#knockCount'))continue
   const cached=originals.get(node)
   const source=cached?.output===node.data?cached.source:node.data
   const key=source.trim()
   if(!key)continue
   const id=node.parentElement.dataset.lead
   let label=translate(key)
   if(zh&&id&&stories[id])label=stories[id][2]
   if(zh&&node.parentElement.id==='unpin')label='取消追蹤'
   const output=source.replace(key,label)
   if(output===node.data)continue
   originals.set(node,{source,output})
   node.data=output
  }
 }
 const controls=document.querySelectorAll('[data-language]')
 const dynamic=document.querySelectorAll('#fieldPages,#spread,#weatherPanel,#studio,#jobs,#arrivalText,#watchText,#mapTitle,#rate,#roam,#crewStatus')
 const observer=new MutationObserver(records=>{
  for(const r of records)for(const child of r.addedNodes)render(child.nodeType===3?r.target:child)
 })
 function refresh(){
  observer.disconnect()
  document.documentElement.lang=zh?'zh-Hant':'en'
  const camera=document.getElementById('camera')
  camera.title=zh?'拍照模式':'Photo mode'
  camera.setAttribute('aria-label',camera.title)
  for(const b of controls){
   b.textContent=zh?'English':'繁體中文'
   b.lang=zh?'en':'zh-Hant'
  }
  for(const opt of document.querySelectorAll('#forecast option')){
   if(!opt.hasAttribute('value'))opt.value=opt.textContent
   opt.textContent=translate(opt.value)
  }
  for(const node of document.querySelectorAll('dialog,header,#arrival,#watchText,#weather,#missions,#camera,#score,#depthPad,#call,#knock,#fast,#cuddle,#hint,#do,#notice,#roam,#plead,#collectNote'))render(node)
  if(zh)for(const el of dynamic)observer.observe(el,{childList:true,subtree:true})
 }
 for(const b of controls)b.onclick=()=>{
  zh=!zh
  writeText(slot,zh?'zh-Hant':'en')
  refresh()
 }
 refresh()
}
