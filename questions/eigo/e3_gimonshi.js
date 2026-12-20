/* =========================================================
   英語：疑問詞（What / Who / Where / When / How など）
   ・ch の先頭が正解（表示時は自動でシャッフル）
   ========================================================= */
KQ.add({ c: "疑問詞", p: "答えに合うように、（　）に入る語を選ぼう。" }, [
  { h: "（　） is this? — It's a pen.", ch: ["What","Who","Where","When"], e: "「これは何？」→ What（何）。" },
  { h: "（　） is that girl? — She is my sister.", ch: ["Who","What","Where","How"], e: "「あの女の子はだれ？」→ Who（だれ）。" },
  { h: "（　） do you live? — I live in Osaka.", ch: ["Where","When","What","Who"], e: "「どこに住んでいる？」→ Where（どこ）。" },
  { h: "（　） is your birthday? — It's May 5th.", ch: ["When","Where","Who","How"], e: "「誕生日はいつ？」→ When（いつ）。" },
  { h: "How （　） are you? — I'm twelve.", ch: ["old","many","much","long"], e: "年れいをたずねるのは How old。" },
  { h: "How （　） cats do you have? — I have two.", ch: ["many","much","old","long"], e: "数をたずねるのは How many＋複数形。" },
  { h: "（　） bag is this? — It's Yuki's.", ch: ["Whose","Who","Where","When"], e: "「だれのかばん？」→ Whose（だれの）。答えの Yuki's（ユキの）がヒント。" },
  { h: "（　） time is it? — It's seven.", ch: ["What","Which","Who","Where"], e: "時こくをたずねるのは What time。" },
  { h: "（　） do you go to school? — By bus.", ch: ["How","What","Who","Which"], e: "「どうやって行く？」→ How（どのように）。By bus＝バスで。" },
  { h: "（　） are you sad? — Because I lost my key.", ch: ["Why","How","What","Where"], e: "Because（なぜなら）で答えているので、理由をたずねる Why。" },
  { h: "How （　） is this? — It's 500 yen.", ch: ["much","many","old","long"], e: "値段をたずねるのは How much。" },
  { h: "（　） do you like, dogs or cats? — I like cats.", ch: ["Which","Who","Where","When"], e: "「AとBのどちら？」→ Which（どちら）。" },
  // ▼ ここに問題を追加（上の行をコピーして書きかえる）
]);
