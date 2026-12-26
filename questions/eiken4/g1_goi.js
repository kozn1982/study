/* =========================================================
   英検4級：語い（単語・熟語）
   ・ch の先頭が正解（表示時は自動でシャッフル）
   ========================================================= */
KQ.add({ c: "語い・熟語", p: "（　）に入るもっとも適切なものを選ぼう。" }, [
  { h: "My father is a （　）. He works at a hospital.<br>（父は医者です。病院で働いています。）", ch: ["doctor","pilot","farmer","singer"], e: "hospital（病院）で働くのは doctor（医者）。" },
  { h: "It's very cold today. Please close the （　）.", ch: ["window","eraser","towel","library"], e: "寒いので window（窓）を閉めてね。" },
  { h: "I was very （　）, so I went to bed early.", ch: ["tired","hungry","famous","clean"], e: "tired＝つかれた。つかれたので早く寝た。" },
  { h: "We have a math （　） tomorrow. I have to study tonight.", ch: ["test","trip","party","concert"], e: "明日 math test（数学のテスト）があるので、今夜勉強しなければならない。" },
  { h: "Ken is good （　） playing the guitar.", ch: ["at","in","on","for"], e: "be good at 〜ing＝〜するのが得意だ。" },
  { h: "Please take （　） your shoes here.", ch: ["off","up","on","out"], e: "take off＝（くつ・服などを）ぬぐ。反対は put on（身につける）。" },
  { h: "I'm looking （　） my cat. Have you seen her?", ch: ["for","at","on","to"], e: "look for＝さがす。look at＝見る。" },
  { h: "My sister gets （　） at six every morning.", ch: ["up","on","off","in"], e: "get up＝起きる。" },
  { h: "Yuki usually goes to school （　） bike.", ch: ["by","on","with","in"], e: "by bike＝自転車で。by bus, by train も同じ形。" },
  { h: "A: Is this your notebook?<br>B: Yes, it's （　）. Thank you.", ch: ["mine","my","me","I"], e: "mine＝わたしのもの。うしろに名詞がないときは mine。" },
  { h: "The movie was very （　）. Everyone laughed.", ch: ["funny","sad","quiet","sick"], e: "みんなが笑った → funny（おもしろい・おかしい）。" },
  { h: "There are twelve months in a （　）.", ch: ["year","week","day","season"], e: "1 year（1年）は12か月。" },
  // ▼ ここに問題を追加（上の行をコピーして書きかえる）
]);


// 英検4級：追加のオリジナル問題（正解は ch の先頭）
KQ.add({ c: "語い・熟語", p: "（　）に入るもっとも適切なものを選ぼう。" }, [
  {"h": "The floor is wet. Please be （　） when you walk.", "ch": ["careful", "polite", "ready", "late"], "e": "床がぬれているので careful（気をつけて）。"},
  {"h": "The sun was bright, so Dad wore （　） to protect his eyes.", "ch": ["sunglasses", "gloves", "boots", "earphones"], "e": "日差しから目を守るのは sunglasses（サングラス）。"},
  {"h": "My suitcase is too （　） for me to lift. It is full of books.", "ch": ["heavy", "empty", "wide", "soft"], "e": "本がいっぱいで持ち上げられないので heavy（重い）。"},
  {"h": "There was no one in the room. It was （　）.", "ch": ["empty", "busy", "round", "wet"], "e": "人がだれもいない部屋は empty（空の、人がいない）。"},
  {"h": "Please （　） me your ruler. I forgot to bring mine.", "ch": ["lend", "borrow", "collect", "break"], "e": "lend 人 物 は「人に物を貸す」。borrow は「借りる」。"},
  {"h": "My aunt moved to a new house. I don't know her new （　）.", "ch": ["address", "lesson", "hobby", "picture"], "e": "引っ越し先を知るときに必要なのは address（住所）。"},
  {"h": "Write your name at the （　） of the page, above the title.", "ch": ["top", "back", "side", "end"], "e": "above the title は「題名の上に」。at the top of the page は「ページのいちばん上に」。"},
  {"h": "I can't hear the music. Please turn （　） the volume.", "ch": ["up", "into", "over", "around"], "e": "turn up the volume は「音量を上げる」。"},
  {"h": "We have no milk. Can you buy some on your （　） home?", "ch": ["way", "place", "street", "evening"], "e": "on your way home は「家に帰る途中で」。"},
  {"h": "Anna caught a cold, so she was absent （　） school yesterday.", "ch": ["from", "to", "with", "of"], "e": "be absent from school は「学校を休む」。"},
  {"h": "John likes taking （　） of birds with his new camera.", "ch": ["pictures", "messages", "maps", "notes"], "e": "take pictures of は「～の写真を撮る」。カメラがヒント。"},
  {"h": "The concert is next Sunday. I'm looking forward （　） it.", "ch": ["to", "at", "with", "about"], "e": "look forward to は「～を楽しみにする」。"},
  {"h": "Please （　） this bag to the kitchen. Your lunch is inside it.", "ch": ["carry", "draw", "fill", "wear"], "e": "carry A to B は「AをBへ運ぶ」。"},
  {"h": "After twenty minutes of running, I stopped to take a （　）.", "ch": ["break", "seat", "bus", "lesson"], "e": "take a break は「休憩する」。ここでは走るのをやめて一休みする場面。"},
  {"h": "Tom can't find his bus ticket. He wants to know （　） he put it.", "ch": ["where", "who", "which", "how long"], "e": "置いた場所を知りたいので where。where he put it は「どこに置いたか」。"},
  {"h": "I have two pens. One is black, and the （　） is blue.", "ch": ["other", "next", "last", "same"], "e": "one ... the other ... は「二つのうち一つは…、もう一つは…」。"},
  {"h": "Please speak more （　）. You are talking too fast for me.", "ch": ["slowly", "sadly", "loudly", "early"], "e": "too fast（速すぎる）がヒントなので slowly（ゆっくり）。"},
  {"h": "Mia got a letter from her friend. She wants to （　） to it today.", "ch": ["reply", "listen", "wait", "arrive"], "e": "reply to a letter は「手紙に返事をする」。"},
  {"h": "The bus was （　） of people, so I had to stand.", "ch": ["full", "free", "kind", "afraid"], "e": "be full of は「～でいっぱいだ」。人が多く、立つことになった。"},
  {"h": "Let's meet in （　） of the museum, outside by the main doors.", "ch": ["front", "middle", "shape", "time"], "e": "in front of は「～の前で」。入口の外というヒントがある。"},
  {"h": "The soup is hot. Please wait until it gets （　）.", "ch": ["cooler", "darker", "deeper", "louder"], "e": "熱いスープなので cooler（もっと冷める）まで待つ。"},
  {"h": "My brother wants to （　） the tennis club at his new school.", "ch": ["join", "send", "lend", "keep"], "e": "join the tennis club は「テニス部に入る」。"},
  {"h": "The box is made （　） wood, not plastic.", "ch": ["of", "to", "by", "for"], "e": "be made of は「～でできている」。wood は「木材」。"},
  {"h": "Amy left her pencil case at school. She went back to （　） it.", "ch": ["get", "teach", "visit", "drink"], "e": "get はここでは「取ってくる」。忘れた筆箱を取りに学校へ戻った。"},
]);
