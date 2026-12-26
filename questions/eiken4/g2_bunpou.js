/* =========================================================
   英検4級：文法（過去形・未来・比較・不定詞など）
   ・ch の先頭が正解（表示時は自動でシャッフル）
   ========================================================= */
KQ.add({ c: "文法", p: "（　）に入るもっとも適切なものを選ぼう。" }, [
  { h: "I （　） my homework last night.", ch: ["did","do","does","doing"], e: "last night（昨夜）は過去。do の過去形は did。" },
  { h: "（　） you watch TV yesterday?", ch: ["Did","Do","Were","Are"], e: "yesterday（昨日）の一般動詞の疑問文は Did で始める。" },
  { h: "We were （　） soccer at that time.", ch: ["playing","play","played","plays"], e: "was / were＋〜ing で「（そのとき）〜していた」（過去進行形）。" },
  { h: "It will （　） sunny tomorrow.", ch: ["be","is","was","being"], e: "will のあとは動詞の原形。is の原形は be。" },
  { h: "I'm going （　） visit my grandmother next Sunday.", ch: ["to","for","at","will"], e: "be going to＋動詞の原形＝〜するつもりだ。" },
  { h: "Tom is （　） than his brother.", ch: ["taller","tall","tallest","more tall"], e: "than（〜より）があるので比較級 taller。" },
  { h: "This is the （　） book in the library.", ch: ["oldest","older","old","most old"], e: "the＋〜est で「いちばん〜」（最上級）。" },
  { h: "There （　） three apples on the table.", ch: ["are","is","be","am"], e: "three apples（複数）なので There are。" },
  { h: "You （　） run in the classroom.", ch: ["must not","must","have","don't have"], e: "must not＝〜してはいけない（禁止）。教室で走ってはいけません。" },
  { h: "I want （　） a doctor in the future.", ch: ["to be","be","being","am"], e: "want to＋動詞の原形＝〜したい。to be a doctor＝医者になること。" },
  { h: "My mother enjoys （　） flowers.", ch: ["growing","grow","to grow","grows"], e: "enjoy のあとは 〜ing の形。enjoy growing＝育てるのを楽しむ。" },
  { h: "I have to （　） my room today.", ch: ["clean","cleans","cleaning","cleaned"], e: "have to＋動詞の原形＝〜しなければならない。" },
  // ▼ ここに問題を追加（上の行をコピーして書きかえる）
]);


// 英検4級：追加のオリジナル問題（正解は ch の先頭）
KQ.add({ c: "文法", p: "（　）に入るもっとも適切なものを選ぼう。" }, [
  {"h": "I didn't （　） any bread at the store.", "ch": ["buy", "bought", "buys", "buying"], "e": "didn't の直後は動詞の原形 buy。"},
  {"h": "My parents （　） at home when I called them.", "ch": ["were", "was", "is", "be"], "e": "my parents は複数で、電話したのは過去なので were。"},
  {"h": "You （　） bring a towel. The pool will give you one.", "ch": ["don't have to", "had to", "must to", "not have to"], "e": "don't have to は「～する必要はない」。タオルを借りられる。"},
  {"h": "I went to the post office （　） send a letter.", "ch": ["to", "so", "because", "during"], "e": "to＋動詞の原形で目的を表す。「手紙を送るために」。"},
  {"h": "My father finished （　） the car before lunch.", "ch": ["washing", "wash", "to wash", "washed"], "e": "finish の後ろは動詞の ing 形。finished washing で「洗い終えた」。"},
  {"h": "This dictionary is （　） useful than that one.", "ch": ["more", "most", "many", "much"], "e": "useful の比較級は more useful。than は比較の目印。"},
  {"h": "There isn't （　） juice in the bottle.", "ch": ["any", "many", "a few", "one"], "e": "否定文で「少しも～ない」は not ... any。juice は数えない名詞。"},
  {"h": "How （　） water do we need?", "ch": ["much", "many", "often", "old"], "e": "数えない名詞 water の量を聞くので How much。"},
  {"h": "Lisa has two watches, but she doesn't wear （　） every day.", "ch": ["them", "they", "their", "theirs"], "e": "wear の目的語には them（それらを）。two watches を指す。"},
  {"h": "I'll call you （　） I get home.", "ch": ["when", "during", "with", "until to"], "e": "when I get home は「家に着いたときに」。未来のことでも、この when 節では現在形。"},
  {"h": "I stayed inside （　） it was snowing hard.", "ch": ["because", "before of", "but to", "during"], "e": "because の後ろには主語と動詞のある文が続く。「雪が激しく降っていたので」。"},
  {"h": "Please give （　） this message when you see him.", "ch": ["him", "he", "his", "he's"], "e": "give 人 物 の順。人の部分は目的格 him。"},
  {"h": "You look cold. （　） I close the door for you?", "ch": ["Shall", "Did", "Am", "Was"], "e": "Shall I ～? は「私が～しましょうか」と申し出る言い方。"},
  {"h": "I don't have anything （　） in my bag.", "ch": ["to eat", "eat", "ate", "eats"], "e": "anything to eat は「何か食べる物」。to eat は anything を後ろから説明する。"},
  {"h": "My brother is old enough （　） his bike to school.", "ch": ["to ride", "riding", "ride", "rode"], "e": "形容詞＋enough＋to ～ で「～できるほど十分に…」。"},
  {"h": "The flowers on the desk （　） beautiful.", "ch": ["look", "looks", "looking", "to look"], "e": "主語は the flowers。look＋形容詞で「～に見える」。"},
  {"h": "私は毎週その花に水をやります。<br>語句：week / water / flowers / every / the<br>I （　）.", "ch": ["water the flowers every week", "every water the flowers week", "the flowers water every week", "water every flowers the week"], "e": "I water the flowers every week. が完成文。every week は「毎週」。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "そのかばんの中には何が入っていますか。<br>語句：that / in / is / bag / what<br>（　）?", "ch": ["What is in that bag", "What in that bag is", "Is what that bag in", "What that is in bag"], "e": "What is in that bag? が完成文。what が主語、in that bag が場所。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "私は家で映画を見るのが好きです。<br>語句：at / movies / watching / home / like<br>I （　）.", "ch": ["like watching movies at home", "like movies watching at home", "watching like movies at home", "like at movies watching home"], "e": "like watching movies は「映画を見るのが好き」。at home は「家で」。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "彼女は私にその大きな地図を見せてくれました。<br>語句：big / map / me / that / showed<br>She （　）.", "ch": ["showed me that big map", "showed that me big map", "me showed that big map", "that map showed me big"], "e": "show A B で「AにBを見せる」。that big map は「その大きな地図」。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "私たちの犬は以前より速く走れます。<br>語句：than / run / before / faster / can<br>Our dog （　）.", "ch": ["can run faster than before", "can faster run than before", "can run than faster before", "can than run faster before"], "e": "can の後ろは run。faster than before は「以前より速く」。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "その写真をもう一度見ましょう。<br>語句：picture / at / again / the / look<br>Let's （　）.", "ch": ["look at the picture again", "look the picture at again", "at look the picture again", "look again at picture the"], "e": "Let's の後ろに原形 look。look at the picture で「その写真を見る」。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "ここから市役所までどのくらい遠いですか。<br>語句：is / from / far / it / how<br>（　） here to city hall?", "ch": ["How far is it from", "How is far it from", "How far it is from", "How is it from far"], "e": "How far で距離を質問する。from A to B は「AからBまで」。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
  {"h": "これらの花はいくらですか。<br>語句：flowers / much / how / these / are<br>（　）?", "ch": ["How much are these flowers", "How these flowers are much", "How much these are flowers", "How are much these flowers"], "e": "How much で値段をたずねる。複数の these flowers に合わせて are。", "p": "日本文の意味になるように、5語を正しく並べたものを選ぼう。"},
]);
