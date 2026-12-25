/* =========================================================
   英検4級：読解（お知らせ・メール・短い文）
   ・ch の先頭が正解（表示時は自動でシャッフル）
   ========================================================= */
KQ.add({ c: "読解", p: "英文を読んで、質問の答えを選ぼう。" }, [
  { h: "<b>Summer Festival</b><br>Date: July 20 / Time: 5 p.m. – 9 p.m.<br>Place: Green Park<br>Fireworks start at 8 p.m.<br><br>Q. When do the fireworks start?", ch: ["At 8 p.m.","At 5 p.m.","At 9 p.m.","On July 8."], e: "Fireworks start at 8 p.m.（花火は午後8時に始まる）と書いてある。" },
  { h: "<b>Summer Festival</b><br>Date: July 20 / Time: 5 p.m. – 9 p.m.<br>Place: Green Park<br><br>Q. Where is the festival?", ch: ["At Green Park.","At the school.","At the station.","At the library."], e: "Place（場所）：Green Park。" },
  { h: "<b>School Library</b><br>Open: Monday – Friday, 8 a.m. – 5 p.m.<br>You can borrow three books for two weeks.<br><br>Q. How many books can students borrow?", ch: ["Three.","Two.","Five.","Eight."], e: "You can borrow three books（3冊借りられる）。two weeks は借りられる期間。" },
  { h: "<b>School Library</b><br>Open: Monday – Friday<br><br>Q. Is the library open on Saturday?", ch: ["No, it isn't.","Yes, it is.","Yes, in the morning.","Only in summer."], e: "Monday – Friday（月曜〜金曜）なので、土曜日は開いていない。" },
  { h: "From: Mika<br>To: Emma<br>Hi Emma, my brother has a baseball game this Sunday. Do you want to come with me? It starts at 1 p.m.<br><br>Q. What will Mika do on Sunday?", ch: ["Watch her brother's baseball game.","Play baseball with Emma.","Go shopping with her brother.","Have a party at home."], e: "my brother has a baseball game this Sunday（日曜日に兄［弟］の野球の試合がある）→ 見に行く。" },
  { h: "From: Mika<br>Hi Emma, the game starts at 1 p.m. Let's meet at the station at 12:30.<br><br>Q. What time will they meet?", ch: ["At 12:30.","At 1:00.","At 12:00.","At 1:30."], e: "Let's meet at the station at 12:30.（12時30分に駅で会おう）。" },
  { h: "Ken likes cooking. Last Saturday, he made curry for his family. His mother said, \"It's delicious!\"<br><br>Q. What did Ken make last Saturday?", ch: ["Curry.","A cake.","Sandwiches.","Pizza."], e: "he made curry（カレーを作った）。" },
  { h: "Ken likes cooking. Last Saturday, he made curry for his family.<br><br>Q. Who did Ken cook for?", ch: ["His family.","His friends.","His teacher.","Himself."], e: "for his family（家族のために）。" },
  { h: "Aya has a dog. Its name is Momo. Every morning, Aya walks Momo before school.<br><br>Q. When does Aya walk her dog?", ch: ["Every morning before school.","Every evening after school.","On Sundays only.","At night."], e: "Every morning, ... before school（毎朝、学校の前に）。" },
  { h: "<b>Sale!</b><br>T-shirts: 1,000 yen → 800 yen<br>Caps: 1,500 yen → 1,200 yen<br><br>Q. How much is a cap now?", ch: ["1,200 yen.","1,500 yen.","800 yen.","1,000 yen."], e: "Caps（ぼうし）は 1,500円 → 1,200円 に値下げ。" },
  { h: "Tom visited Japan last spring. He stayed in Tokyo for five days and went to Nara by train.<br><br>Q. How long did Tom stay in Tokyo?", ch: ["For five days.","For two weeks.","For one month.","For three days."], e: "He stayed in Tokyo for five days.（東京に5日間いた）。" },
  { h: "Tom visited Japan last spring. He went to Nara by train.<br><br>Q. How did Tom go to Nara?", ch: ["By train.","By bus.","By car.","By plane."], e: "went to Nara by train（電車で奈良へ行った）。" },
  // ▼ ここに問題を追加（上の行をコピーして書きかえる）
]);
