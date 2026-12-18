/* ================= DATA / I18N / STORAGE ================= */
'use strict';
function ls(k,v){try{if(v===undefined){const s=localStorage.getItem(k);return s?JSON.parse(s):null}if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null}
const META=Object.assign({lang:0,q:'auto',vol:.8,sens:1,ach:{},ends:{},endless:false,best:0,peeps:0,tts:true,inv:false,bob:true,tut:true,noted:0},ls('dotd_meta')||{});
function saveMeta(){ls('dotd_meta',META)}
let LI=META.lang|0;
function fmt(s,v){return v?s.replace(/\{(\w+)\}/g,(m,k)=>v[k]!==undefined?v[k]:m):s}
function tx(o){return o?(o[LI]||o[0]):''}
function t(k,v){return fmt(tx(T[k]||[k,k]),v)}
function RT(V){return ROLES[V.rk||V.role]}
const T={
tagline:["Not everyone who knocks is human.","ノックする者が、人間とは限らない。"],
newGame:["NEW GAME","NEW GAME ／ はじめから"],continue:["CONTINUE","CONTINUE ／ つづきから"],endless:["ENDLESS MODE","ENDLESS MODE ／ 無限"],achievements:["ACHIEVEMENTS","ACHIEVEMENTS ／ 実績"],settings:["SETTINGS","SETTINGS ／ 設定"],
diffDesc:["Survive seven nights. Higher difficulty: fewer questions, subtler signs, faster learning mimics, a longer hunt. If you never open the door, you will starve.","7日間を生き延びる。難易度が上がるほど質問の回数は減り、異常は見抜きにくく、擬態者の学習は速く、侵入時の追跡は長くなる。誰も入れなければ、いずれ飢える。"],
diffE:["EASY — more questions, clear signs, mimics adapt once.","やさしい — 質問が多く、異常が分かりやすい。擬態者の学習は1回まで。"],diffN:["NORMAL — the intended experience.","ふつう — 想定どおりの体験。"],diffH:["HARD — few questions, subtle signs, mimics adapt quickly.","むずかしい — 質問が少なく、異常は微か。擬態者はすぐに学習する。"],
endlessDesc:["No rescue is coming. See how many nights you last.","救助は来ない。何夜、耐えられるか。"],
easy:["EASY","やさしい"],normal:["NORMAL","ふつう"],hard:["HARD","むずかしい"],back:["BACK","戻る"],close:["CLOSE","閉じる"],
endings:["ENDINGS","エンディング"],seen:["Reached","到達済み"],unseen:["Not yet reached","未到達"],bestEndless:["Endless best (nights)","無限モード最高記録（夜）"],
language:["LANGUAGE","言語"],quality:["GRAPHICS","画質"],qAuto:["AUTO","自動"],qLow:["LOW","低"],qMed:["MEDIUM","中"],qHigh:["HIGH","高"],volume:["VOLUME","音量"],sens:["LOOK SENSITIVITY","視点感度"],
tts:["SPOKEN VOICES","音声読み上げ"],on:["ON","オン"],off:["OFF","オフ"],invert:["INVERT LOOK (Y)","視点の上下反転"],bob:["HEAD BOB","歩行時の揺れ"],tutorial:["TUTORIAL ON NIGHT 1","1日目のチュートリアル"],
ttsNote:["Spoken voices use your device's speech engine. Off = muffled murmurs through the door.","音声読み上げは端末の音声エンジンを使います。オフにすると、ドア越しのくぐもった声になります。"],
ctrlHelp:["PC: WASD move · Shift run · C crouch · mouse look · E interact (hold for some) · F flashlight · N notebook · Space hold breath · Esc pause.  Touch: left stick to move, drag to look, buttons on the right.","PC：WASD移動・Shiftで走る・Cでしゃがむ・マウスで視点・Eで調べる（長押しの操作あり）・F懐中電灯・Nでノート・Spaceで息を止める・Escでポーズ。タッチ：左スティックで移動、ドラッグで視点、右側のボタンで操作。"],
paused:["PAUSED","ポーズ"],pauseNote:["The corridor is still out there.","廊下は、まだそこにある。"],resume:["RESUME","再開"],toTitle:["TITLE","タイトルへ"],
night:["NIGHT","NIGHT"],endlessNight:["ENDLESS · NIGHT","ENDLESS · NIGHT"],endlessNote:["No signal. No rescue. Hold the door.","電波なし。救助なし。扉を守れ。"],
hintTV:["An emergency broadcast is on the TV. Go and read it.","テレビで緊急放送が流れている。確認しよう。"],
hintNews:["Check tonight's broadcast on the TV. The rules change.","今夜の放送をテレビで確認しよう。状況は変わっていく。"],
hintDoor:["Go to the front door. Look before you decide anything.","玄関へ。決める前に、まず覗いて確かめる。"],
hintPeep:["Drag to look around. FOCUS to study the face. One odd sign proves nothing — frightened people act strangely too.","ドラッグで見回す。「注視」で顔を観察。異常が一つあるだけでは証拠にならない。怯えた人間も不自然に振る舞う。"],
hintLock:["The door is UNLOCKED. Lock it.","ドアの鍵が開いている。施錠しよう。"],hintFlash:["Blackout. Use your flashlight (F / LIGHT).","停電だ。懐中電灯を使おう（F／LIGHT）。"],
hintBed:["The corridor is quiet. Go to bed to sleep until morning.","廊下が静かになった。ベッドで朝まで眠ろう。"],
hintRoommate:["They're staying with you now. Talk to them — they eat, they help, and they remember how you treat them.","この人は同居することになった。話しかけてみよう。食料を食べ、協力し、あなたの扱いを覚えている。"],
hintHide:["HIDE: wardrobe (bedroom), under the bed, behind the bathtub curtain. Hold your breath when it comes close. Never let it see where you hide.","隠れ場所：寝室のクローゼット、ベッドの下、浴槽のカーテンの裏。近づいてきたら息を止める。隠れるところを見られてはいけない。"],
i_door:["Front door — look outside","玄関ドア — 外を覗く"],i_phone:["Telephone","電話"],i_answer:["Answer the phone","電話に出る"],i_cctv:["Security monitor","監視カメラ モニター"],i_swOff:["Lights off","照明を消す"],i_swOn:["Lights on","照明をつける"],
i_tv:["Watch the broadcast","放送を見る"],i_tvOff:["Turn the TV off","テレビを消す"],i_fridge:["Refrigerator","冷蔵庫"],i_bed:["Bed","ベッド"],i_sleep:["Sleep until morning","朝まで眠る"],i_diary:["Read your notes","メモを読む"],i_mirror:["Mirror","鏡"],i_slideO:["Open balcony door","ベランダの戸を開ける"],i_slideC:["Close balcony door","ベランダの戸を閉める"],
i_cabB:["Push the cabinet against the door (hold)","棚をドアの前へ押す（長押し）"],i_cabU:["Pull the cabinet away (hold)","棚をドアから離す（長押し）"],
i_bathO:["Open the bathroom door","洗面所のドアを開ける"],i_bathC:["Close the bathroom door","洗面所のドアを閉める"],i_bathL:["Lock the bathroom door","洗面所のドアを施錠する"],i_bathU:["Unlock the bathroom door","洗面所のドアを解錠する"],i_broken:["The door is broken","ドアは壊れている"],
i_bedO:["Open the bedroom door","寝室のドアを開ける"],i_bedC:["Close the bedroom door","寝室のドアを閉める"],
i_wardrobe:["Hide in the wardrobe","クローゼットに隠れる"],i_tub:["Hide behind the bath curtain","浴槽のカーテンの裏に隠れる"],i_under:["Hide under the bed","ベッドの下に隠れる"],i_unhide:["Leave the hiding place","隠れ場所から出る"],
i_sofa:["Rest on the sofa","ソファで休む"],i_tap:["Turn off the tap","蛇口を閉める"],i_talk:["Talk to {name}","{name}と話す"],
noPower:["No power left.","電力が残っていない。"],fridge:["REFRIGERATOR","冷蔵庫"],fridgeTxt:["Food: {n} ration(s). Every morning you eat 1, each roommate eats ½. People you shelter sometimes bring more.","食料：{n}食分。毎朝あなたは1、同居人は1人につき½を食べる。迎え入れた人が食料を持ってくることもある。"],
noSleep:["You can't sleep. Not while someone may still come.","眠れない。まだ誰かが来るかもしれない。"],noBatt:["The flashlight is dead.","懐中電灯の電池が切れている。"],noNow:["Not now.","今はできない。"],
rested:["You sit in the dark for a while and let your heart slow down.","しばらく暗がりに座り、鼓動が落ち着くのを待った。"],
mirror:["MIRROR","鏡"],mirror1:["You look tired. You look like yourself.","疲れた顔をしている。自分の顔だ。"],mirror2:["Your reflection blinks a moment after you do.","鏡の中の自分が、一瞬遅れてまばたきをした。"],mirror3:["Your reflection does not blink. You wait. It does not blink.","鏡の中の自分は、まばたきをしない。待ってみる。しない。"],
mirrorText:["Words have been drawn in the steam on the glass: LET ME IN.","鏡の曇りに、指で文字が書かれている：「イレテ」"],
tvTitle:["EMERGENCY BROADCAST — OCT 2027","緊急放送 — 2027年10月"],tvOffBtn:["TURN OFF","消す"],
someone:["Someone is at the door.","玄関に誰かいる。"],
peepEmpty:["The corridor is empty. The light hums.","廊下には誰もいない。蛍光灯が低く唸っている。"],peepNobody:["Nobody is there. Nobody was ever there.","誰もいない。最初から、誰もいなかった。"],peepLinger:["It has not left. It is standing very still.","まだ立ち去っていない。微動だにせず立っている。"],
peepFeet:["The light under the door is broken by two shadows. The peephole shows no one.","ドアの下の光が、二つの影で途切れている。ドアスコープには誰も映っていない。"],
peepSee:["Someone is standing outside your door.","ドアの外に誰かが立っている。"],peepTwo:["Two people are standing outside. If you open, both come in.","二人立っている。開ければ、二人とも入ってくる。"],peepLeft:["Footsteps move away down the corridor.","足音が廊下を遠ざかっていく。"],
peepWet:["They are soaked from the rain.","雨でずぶ濡れだ。"],peepDry:["Their clothes are dry.","服は乾いている。"],
unknownVisitor:["VISITOR","訪問者"],corridor:["CORRIDOR","廊下"],patience:["PATIENCE","相手の我慢"],barricaded:["BARRICADED","バリケード中"],
aAsk:["ASK ▸","質問する ▸"],aAskBack:["◂ BACK","◂ 戻る"],aWho:["Who are you?","誰か尋ねる"],aAgain:["Why are you here? (again)","用件をもう一度"],aID:["Show ID","身分証を求める"],aQ:["Test question","確認の質問"],aTonight:["What's happening out there?","外の様子を聞く"],aPast:["What did you tell me last time?","前回の話を聞く"],
aFocus:["Focus","注視"],aUnfocus:["Stop focusing","注視をやめる"],aSwitch:["Other person","もう一人へ"],aMark:["Notebook ✎","ノートに記録 ✎"],
aOpen:["OPEN THE DOOR","ドアを開ける"],aRefuse:["Turn away","断る"],aLock:["Lock","施錠する"],aUnlock:["Unlock","解錠する"],aBack:["Step back","離れる"],
qWho:["> Who is it? Why are you here?","＞ どなたですか。何の用です？"],qAgain:["> Tell me again why you're here.","＞ もう一度、用件を言ってください。"],qID:["> Hold your ID up to the lens.","＞ 身分証をレンズに向けてください。"],qRefuse:["> I can't open the door. Please leave.","＞ 開けられません。帰ってください。"],
qTonight:["> What's happening out there tonight?","＞ 外は今、どうなっていますか？"],qPast:["> When you came before — what did you tell me?","＞ 前に来た時、何と言っていましたか？"],
noRoom:["There is no room for anyone else (3 people already live here).","もう誰かを入れる余裕はない（すでに3人が同居している）。"],
idName:["NAME","氏名"],idRole:["TITLE","職名"],idValid:["VALID THRU","有効期限"],idShown:["They hold a card up to the lens. (It is October 2027.)","レンズにカードが掲げられた。（現在は2027年10月）"],
phone:["TELEPHONE","電話"],phoneIdle:["A dial tone. There is no one you need to call right now.","発信音。今は掛けるべき相手がいない。"],phoneAsk:["Who do you call? Verifying takes time — it costs 2 patience.","誰に確認する？ 確認には時間がかかる（我慢を2消費）。"],
phoneNoName:["You don't know the visitor's name yet. Ask at the door first.","まだ訪問者の名前を知らない。先に玄関で尋ねよう。"],phoneNoOne:["There is no one you could call about {name}.","{name}について確認できる相手がいない。"],phoneDone:["You already called about {name}.","{name}についてはもう確認した。"],phoneNoTime:["They won't wait long enough for a call.","電話している間、相手は待ってくれそうにない。"],
dialing:["You dial {c}.","{c}に電話をかけた。"],lineClick:["(The line clicks twice before it connects.)","（繋がる前に、回線が二度カチリと鳴った。）"],
phoneOk:["“{name}? Yes, I can confirm that. They should be at your building right now.”","「{name}ですか。はい、確認できます。今ちょうどそちらの建物にいるはずです」"],
phoneElse:["“{name}…? That can't be right. {name} is standing right here beside me.” The line goes dead.","「{name}…？ そんなはずはありません。{name}なら今、私の隣に立っています」 通話が切れた。"],
phoneElseAcq:["A sleepy voice answers. It is {name}. “Hello…? I'm at home. Why are you whispering?”","眠そうな声が出た。{name}の声だ。「もしもし…？ 家にいるけど。どうして小声なの？」"],
phoneNone:["It rings eleven times. Nobody answers. The line hisses.","呼び出し音が11回。誰も出ない。回線がざらついた音を立てる。"],
ownVoice:["Breathing. Then a voice — your own voice. “…It's me. Don't open the door.” A pause. “…It's me. Open the door.”","息づかい。それから声がした。自分自身の声だ。「…私だ。ドアを開けるな」 間があって、「…私だ。ドアを開けろ」"],hangUp:["HANG UP","切る"],
camLbl:["CAM 01 — CORRIDOR 3F","CAM 01 — 3階廊下"],camBroken:["CAM 01 — NO SIGNAL","CAM 01 — 信号なし"],
rFood:["FOOD","食料"],rBatt:["BATTERY","電池"],rPower:["POWER","電力"],rIntel:["INTEL","情報"],rMind:["MIND","精神"],unlocked:["DOOR UNLOCKED","鍵が開いている"],
morning:["MORNING — NIGHT {n} SURVIVED","朝 — {n}日目の夜を生き延びた"],rAdmit:["You let them in","迎え入れた"],rRefuse:["You turned them away","追い返した"],rIgnore:["You did not answer","応答しなかった"],rExpel:["You made them leave","追い出した"],wasMimic:["NOT HUMAN","人間ではなかった"],wasHuman:["HUMAN","人間だった"],
noVisitors:["No one came.","誰も来なかった。"],mFood:["Food left: {n} ration(s).","残りの食料：{n}食分。"],mHungry:["There was nothing for you to eat. Your hands shake.","あなたの分の食べ物はなかった。手が震える。"],mGuilt:["You think about the {n} real voice(s) you sent back into the dark.","闇の中へ追い返した{n}人の本物の声が、頭から離れない。"],
mFeedAll:["Feed everyone (−{n})","全員で食べる（−{n}）"],mFeedSelf:["Eat alone (−1)","自分だけ食べる（−1）"],mGive:["Give your share to them (−{n})","自分の分を同居人に回す（−{n}）"],mNone:["Nobody eats","誰も食べない"],
mAteNot:["{name} said they weren't hungry. Their portion is untouched.","{name}は「お腹は空いていない」と言った。分けた食事には手がつけられていない。"],mUnfed:["{name} went hungry.","{name}は何も食べられなかった。"],mLeft:["{name} left before dawn and took {n} ration(s) with them.","{name}は夜明け前に出て行った。食料を{n}食分持って。"],
mDrop:["At dawn one of your roommates braved the roof and brought back a relief drop: +2 food.","夜明け、同居人の一人が屋上まで出て、投下された救援物資を持ち帰った：食料+2。"],
mBreakfast:["BREAKFAST","朝食"],mBreakQ:["You have {f} ration(s). How do you share them?","食料は{f}食分。どう分ける？"],
mAdapt:["They are learning. {n}","奴らは学習している。{n}"],
nextNight:["NEXT NIGHT","次の夜へ"],endingK:["ENDING","ENDING"],gameOver:["GAME OVER","GAME OVER"],retry:["RETRY THIS NIGHT","この夜をやり直す"],
stats:["Night {d} · sheltered {s} · turned away {t} · impostors refused {m}","{d}日目 · 保護 {s}人 · 追い返した人間 {t}人 · 退けた擬態 {m}体"],endlessUnlocked:["ENDLESS MODE unlocked.","ENDLESS MODE が解放された。"],
noIntel:["Nothing yet. People you let in may know things.","まだ何もない。迎え入れた人が何か知っているかもしれない。"],
noGL:["This device or browser could not start WebGL.","この端末またはブラウザではWebGLを開始できませんでした。"],
huntStart:["It's inside. HIDE. RUN. Don't let it see where you go.","中に入られた。隠れろ。逃げろ。どこへ行くか見られるな。"],huntEnd:["Silence. The front door bangs shut. It's gone — for now.","静寂。玄関のドアが乱暴に閉まった。行ってしまった──今は。"],
huntFight:["{name} and the others drive it back into the corridor.","{name}たちが、それを廊下へ押し戻した。"],huntDoor:["It's hammering on the door.","ドアを激しく叩いている。"],huntBreak:["The door splinters.","ドアが砕けた。"],
huntWho:["{name} stops pretending.","{name}が、人間のふりをやめた。"],
breakin:["Something is trying to force the front door.","何かが玄関のドアをこじ開けようとしている。"],breakinStop:["It stops. The cabinet held.","止んだ。棚が持ちこたえた。"],breakinThump:["The door shudders against the cabinet.","ドアが棚にぶつかって震えた。"],
doorUnlockedEv:["(Click. Someone in the apartment unlocked the front door.)","（カチリ。部屋の中の誰かが玄関の鍵を開けた。）"],
holdBreath:["HOLD BREATH","息を止める"],breath:["BREATH","息"],
tapOn:["Water is running in the bathroom.","洗面所で水が流れている。"],
rlx1:["The rain softens. For a moment, nothing is wrong.","雨音が和らぐ。一瞬だけ、何もおかしくない。"],
nbTitle:["EVIDENCE NOTEBOOK","証拠ノート"],nbTonight:["TONIGHT","今夜"],nbAll:["ALL","全記録"],nbRules:["HOW TO TELL","見分け方"],nbFacts:["WHAT I KNOW","知っていること"],nbAdapt:["THEY LEARN","奴らの学習"],
nbEmpty:["Nothing recorded yet.","まだ何も記録されていない。"],nbScore:["Evidence weight: {n}","証拠の重さ：{n}"],nbGuide:["Weak = 1 · Medium = 2 · Strong = 3. Frightened humans show at most 2 points, and never a strong sign. 3 or more: likely not human.","弱 = 1・中 = 2・強 = 3。怯えた人間が示すのは最大2点まで。強い異常は人間には出ない。3点以上なら人間ではない可能性が高い。"],
nbShaken:["Your mind is slipping. What you see right now may not be real.","精神が揺らいでいる。今見えているものは現実ではないかもしれない。"],
nbTruthH:["— later confirmed HUMAN","— 後に人間だったと判明"],nbTruthM:["— later confirmed NOT HUMAN","— 後に人間ではなかったと判明"],nbMarks:["You noted:","記録した異常："],nbNoMarks:["(no signs noted)","（異常の記録なし）"],nbAdd:["Edit notes ✎","記録を編集 ✎"],
nbNoAdapt:["No sign of it yet.","まだその兆候はない。"],nbNight:["Night {n}","{n}日目"],
markTitle:["WHAT DID YOU SEE?","何が見えた？"],markDone:["DONE","完了"],str:["STRONG","強"],med:["MEDIUM","中"],weak:["WEAK","弱"],
nb_id:["ID card: {name} · {role} · valid thru {v}","身分証：{name}・{role}・有効期限 {v}"],nb_noid:["Had no ID.","身分証を持っていなかった。"],nb_cam:["Camera: {r}","監視カメラ：{r}"],camSeen:["visible","映っていた"],camNone:["NOT visible","映っていなかった"],camTwo:["a second figure crouched beside the door","ドアの脇にもう一人うずくまっていた"],camOut:["no signal","信号なし"],
nb_phone:["Phone: {r}","電話：{r}"],nb_watch:["{name} (watching): {r}","{name}（見張り）：{r}"],
rmHow:["How are you holding up?","調子はどう？"],rmKnow:["Do you know anything that could help?","何か役に立つことを知ってる？"],rmShare:["Give them an extra ration (−1 food)","食料を余分に分ける（食料−1）"],rmWatch:["Keep watch at the door with me","一緒に玄関を見張ってほしい"],rmUnwatch:["You can stop keeping watch","見張りはもういい"],rmLeave:["Ask them to leave","出て行くよう頼む"],
rmLeaveQ:["Make {name} leave? This can't be undone.","{name}を追い出す？ 取り消せない。"],rmYes:["YES, MAKE THEM LEAVE","追い出す"],rmTrust:["Trust","信頼"],rmCan:["Can help with","できること"],rmTalked:["You've already talked tonight.","今夜はもう話をした。"],rmKnowNone:["“I've told you everything I know.”","「知っていることは全部話したよ」"],
rmWatching:["{name} is keeping watch with you.","{name}が一緒に見張っている。"],rmThanks:["“Thank you. I mean it.”","「ありがとう。本当に」"],
rmGoneH:["{name} takes their coat and goes. Nobody looks at you.","{name}は上着を取り、出て行った。誰もあなたを見ない。"],rmGoneM:["{name} smiles. “You'll open the door again. You always do.” It walks out into the corridor.","{name}は微笑んだ。「また扉を開けるよ。君はいつもそうだ」 それは廊下へ出て行った。"],rmGoneFight:["{name} smiles. “No.”","{name}は微笑んだ。「いやだ」"],
tutTitle:["NIGHT 1 — TUTORIAL","1日目 — チュートリアル"],tutSkip:["Skip","スキップ"],
tut0:["Look around (mouse / drag on screen).","周囲を見回す（マウス／画面をドラッグ）。"],tut1:["Walk around your apartment (WASD / left stick).","部屋の中を歩く（WASD／左スティック）。"],tut2:["Turn on your flashlight (F / LIGHT).","懐中電灯をつける（F／LIGHTボタン）。"],tut3:["Watch the emergency broadcast on the living-room TV.","リビングのテレビで緊急放送を見る。"],
tut4:["Open your evidence notebook (N / NOTE).","証拠ノートを開く（N／NOTEボタン）。"],tut5:["Wait near the front door. Someone will come.","玄関の近くで待つ。誰かが来る。"],tut6:["Look through the peephole (front door).","ドアスコープを覗く（玄関ドア）。"],tut7:["ASK ▸ who they are.","「質問する ▸」で誰か尋ねる。"],
tut8:["FOCUS on their face. Watch the eyes, mouth and shadow.","「注視」で顔を観察する。目、口、影を見る。"],tut9:["Write down what you saw (Notebook ✎).","見たものを記録する（ノートに記録 ✎）。"],tut10:["Decide: open the door, or turn them away.","決める：ドアを開けるか、断るか。"],tut11:["Survive the night. When it's quiet, go to bed.","夜を生き延びる。静かになったらベッドへ。"],
};
const NAMES={m:[["Daniel Ross","ダニエル・ロス"],["Kenji Mori","森 健司"],["Tom Hale","トム・ヘイル"],["Ryo Sakai","酒井 涼"],["Marcus Lee","マーカス・リー"],["Shun Ueda","上田 駿"],["Victor Adams","ビクター・アダムズ"],["Owen Price","オーウェン・プライス"],["Taro Ishida","石田 太郎"]],
f:[["Emma Cole","エマ・コール"],["Yuki Tanabe","田辺 由紀"],["Sarah Quinn","サラ・クイン"],["Aoi Kishi","岸 葵"],["Nora Park","ノラ・パク"],["Rin Hayama","葉山 凛"],["Lena Marsh","レナ・マーシュ"],["Mai Ogawa","小川 舞"]],
c:[["Toby","トビー"],["Sora","ソラ"],["Lily","リリー"],["Hina","ひな"]]};
const FACTS={shelter:[["Saint Elm Gymnasium","聖エルム体育館"],["Harbor Hall","ハーバー会館"],["the North Station concourse","北駅コンコース"],["the Ward Library","区立図書館"]],
pet:[["Miso","ミソ"],["Button","ボタン"],["Kuro","クロ"],["Pepper","ペッパー"]],nick:[["Sparrow","すずめ"],["Bean","まめ"],["Little Bell","すず"],["Acorn","どんぐり"]],
room:[["302","302"],["304","304"],["201","201"],["305","305"]],gday:[["Tuesday","火曜日"],["Thursday","木曜日"],["Friday","金曜日"],["Monday","月曜日"]],
pass:[["LANTERN","ランタン"],["HARVEST","ハーベスト"],["NIGHTJAR","ナイトジャー"],["ORCHARD","オーチャード"]],friend:[["Mika","ミカ"],["Jun","ジュン"],["Hana","ハナ"]]};
/* persona: voice rate, base emotions, reactions */
const PERSONA={calm:{rate:.95,emo:{fear:.1}},anxious:{rate:1.08,emo:{fear:.6}},stern:{rate:.92,emo:{anger:.25}},pleading:{rate:1.05,emo:{fear:.6,sad:.5}},warm:{rate:.96,emo:{sad:.15}},odd:{rate:.82,emo:{}}};
const REACT={calm:{id:["Of course. One moment.","もちろんです。少々お待ちを。"],q:["Ask what you need to.","必要なことは聞いてください。"]},anxious:{id:["Y-yes — here, here it is —","は、はい、これです、これ──"],q:["Okay. Okay. Ask.","分かった、分かったから、聞いて。"]},
stern:{id:["Fine. Quickly.","いいでしょう。手短に。"],q:["Is this necessary?","これは必要なことですか。"]},pleading:{id:["Please, I'll show you anything—","お願い、何でも見せますから──"],q:["Anything, just — please hurry.","何でも答えます、だから早く──"]},
warm:{id:["Ah — of course, of course.","ああ、そうですよね、もちろん。"],q:["You're right to be careful.","用心するのは正しいことですよ。"]},odd:{id:["...","……"],q:["...Ask.","……聞きなさい。"]}};
const ROLES={
police:{n:["Police Officer","警察官"],g:'x',ring:1,id:1,out:1,persona:'stern',org:["METRO POLICE DEPARTMENT","市警察本部"],call:["Precinct dispatch","警察署の通信指令"],q:'tv',
 greet:["Police. Officer {name}. Open the door, please.","警察です。{name}巡査です。ドアを開けてください。"],
 reasons:[["We're clearing this building floor by floor. I need to confirm who is inside each unit.","この建物を階ごとに確認しています。各部屋に誰がいるか把握する必要があります。"],["Someone reported screaming on this floor. I need to see that you are unharmed.","この階で悲鳴がしたと通報がありました。あなたの無事を確認させてください。"]],
 short:[["the floor-by-floor check","階ごとの確認"],["the report of screaming","悲鳴の通報"]],thanks:["Thank you. Lock it behind me. I'll tell you what we know.","ありがとう。すぐ鍵をかけて。分かっていることを話します。"],reward:{intel:1,sanity:5},
 tonight:[["Half the patrol cars aren't answering the radio. I saw two of my own men standing in the rain, just watching windows.","パトカーの半分が無線に応答しない。同僚が二人、雨の中に立って窓を見上げていた。ただ、じっと。"],["They're thickest near the station. They line up at the shelters and wait to be let in.","駅の近くに特に多い。避難所の前に並んで、入れてもらうのを待っている。"]],
 ab:["Keeps careful watch: their opinions at the door are usually right.","見張りが正確。玄関での意見はほぼ当たる。"]},
delivery:{n:["Courier","宅配業者"],g:'x',ring:1,id:1,out:1,persona:'calm',org:["KITE EXPRESS — DRIVER","カイト急便 — 配達員証"],call:["Kite Express depot","カイト急便の営業所"],q:'tv',
 greet:["Delivery for this address. {name}, Kite Express.","お届け物です。カイト急便の{name}です。"],
 reasons:[["Emergency ration parcel. The city is paying us to reach every door before the roads close.","非常用の配給品です。道路が封鎖される前に全戸へ届けるよう、市から依頼されています。"],["A package from your family. They paid extra to have it brought tonight.","ご家族からのお荷物です。今夜中に届けるよう追加料金をいただいています。"]],
 short:[["the ration parcel","配給品"],["the package from your family","ご家族からの荷物"]],thanks:["Thanks. Honestly, I just needed to get out of that hallway. Here — this is yours.","助かります。正直、あの廊下から離れたかっただけで。どうぞ、あなたの分です。"],reward:{food:2,batt:25},
 tonight:[["The van's dead on the overpass. I walked the last three blocks. Someone followed me for two of them.","バンが高架の上で止まって、最後の3ブロックは歩きました。そのうち2ブロック、誰かがついてきた。"],["Every building I've been to tonight, someone answers the door who shouldn't.","今夜回った建物はどこも、出てくるはずのない人がドアを開けるんです。"]],
 ab:["Carries spare batteries (+15 battery each morning).","予備の電池を持っている（毎朝 電池+15）。"]},
neighbor:{n:["Neighbor","隣人"],g:'m',name:["Mr. Ito","伊藤さん"],acq:1,persona:'warm',call:["Room {room} landline","{room}号室の固定電話"],q:'room',
 greet:["It's Ito, from next door. Are you awake?","隣の伊藤です。起きていますか。"],
 reasons:[["My power is out and I can hear something moving in my kitchen. Let me wait with you.","うちは停電していて、台所で何かが動く音がするんです。一緒に居させてください。"],["I made too much stew. I thought neither of us should be alone tonight.","シチューを作りすぎましてね。今夜はお互い一人でいない方がいいと思って。"]],
 short:[["the noise in my kitchen","台所の物音"],["the stew","シチュー"]],thanks:["Thank you, thank you. I brought what I had in the cupboard.","ありがとう、本当に。戸棚にあったものを持ってきました。"],reward:{food:1,sanity:6},
 tonight:[["Mrs. Sato upstairs stopped answering her door yesterday. But her lights are on.","上の佐藤さん、昨日からドアに出ないんです。でも明かりはついている。"],["I heard the manager talking in the stairwell. Talking to himself, in two voices.","階段で管理人さんが話しているのを聞きました。一人で、二つの声で。"]],
 ab:["Cooks carefully (everyone eats ½ ration less each morning).","料理が上手（毎朝の食料消費が½減る）。"]},
friend:{n:["Close Friend","親友"],g:'f',acq:1,out:1,persona:'anxious',call:["{name}'s mobile","{name}の携帯"],q:'pet',
 greet:["It's me — {name}. Please tell me you're home.","私だよ、{name}。お願い、居るって言って。"],
 reasons:[["The trains stopped. I walked forty minutes in the rain. I had nowhere else to go.","電車が止まったの。雨の中を40分歩いた。他に行く場所がなくて。"],["You weren't answering your phone. I got scared and came to check on you.","電話に出ないから。怖くなって様子を見に来たの。"]],
 short:[["the trains stopping","電車が止まったこと"],["you not answering","電話に出なかったこと"]],thanks:["Oh, thank god. I bought snacks at the station kiosk. Don't laugh.","よかった…。駅の売店でお菓子買ってきたの。笑わないでよ。"],reward:{food:1,sanity:15},
 tonight:[["There were people standing on the platform after the last train. Not waiting. Just standing.","終電のあとのホームに人が立ってた。待ってるんじゃなくて、ただ立ってるの。"],["My sister called me. Then she called me again, from the same room, and said she hadn't called.","妹から電話があったの。そのあとまた掛かってきて、同じ部屋から、さっきは掛けてないって。"]],
 ab:["Keeps your spirits up (+8 mind each morning).","気持ちを支えてくれる（毎朝 精神+8）。"]},
family:{n:["Family","家族"],g:'f',name:["Mom","お母さん"],acq:1,out:1,persona:'warm',call:["The family home","実家"],q:'nick',
 greet:["Sweetheart, it's Mom. Open up, it's cold out here.","お母さんよ。開けてちょうだい、ここは寒いの。"],
 reasons:[["Your father told me to stay home, but I couldn't leave you alone in this.","お父さんには家にいろと言われたけど、こんな時にあなたを一人にできなくて。"],["The house wasn't safe anymore. I came straight here.","家はもう安全じゃなかったの。まっすぐここへ来たのよ。"]],
 short:[["not leaving you alone","あなたを一人にできないこと"],["the house not being safe","家が安全じゃないこと"]],thanks:["Let me look at you. You're thin. I brought rice and tins.","顔を見せて。痩せたわね。お米と缶詰を持ってきたわ。"],reward:{food:2,sanity:10},
 tonight:[["Your father went out to check the car. Something came back in his coat. I left by the back door.","お父さんが車を見に出たの。戻ってきたのは、お父さんのコートを着た何かだった。私は裏口から出たわ。"],["The neighbors' dog won't stop barking at their own front door.","隣の犬が、自分の家の玄関に向かって吠え続けてるの。"]],
 ab:["Keeps your spirits up (+8 mind each morning).","気持ちを支えてくれる（毎朝 精神+8）。"]},
crying:{n:["Crying Woman","泣いている女性"],g:'f',frantic:1,persona:'pleading',q:'tv',
 greet:["...please. Please, is someone there? My name is {name}.","…お願い。誰か、いませんか。{name}といいます。"],
 reasons:[["My husband went to answer our door and — he didn't come back as himself. I ran.","夫が玄関に出て…戻ってきたのは、夫じゃなかった。逃げてきたんです。"],["I can't find my daughter. She was right behind me on the stairs.","娘が見つからないんです。階段で、すぐ後ろにいたのに。"]],
 short:[["what happened to my husband","夫のこと"],["my daughter","娘のこと"]],thanks:["Thank you... I'll be quiet. I saw how they get in. I'll tell you.","ありがとう…静かにしています。あれがどうやって入るか見ました。お話しします。"],reward:{intel:1,sanity:4},
 tonight:[["It used his voice. It knew the name of our first apartment. It knew everything except how to blink.","夫の声だった。最初に住んだ部屋の名前まで知ってた。知らなかったのは、まばたきの仕方だけ。"],["I live two floors down. I came up the stairs because the elevator opened by itself and someone was inside.","二つ下の階に住んでます。エレベーターが勝手に開いて、中に人が立ってたから、階段で来たんです。"]],
 ab:["Has seen them up close (+1 intel once).","奴らを間近で見ている（情報+1、1回）。"]},
doctor:{n:["Doctor","医師"],g:'x',ring:1,id:1,out:1,persona:'calm',org:["CITY HOSPITAL — PHYSICIAN","市立病院 — 医師"],call:["City Hospital front desk","市立病院の受付"],q:'tv',
 greet:["Dr. {name}, City Hospital outreach. May I come in?","市立病院 巡回医の{name}です。入ってもよろしいですか。"],
 reasons:[["We're checking residents for bite wounds and shock. It takes two minutes.","住民の咬傷とショック症状を確認しています。2分で済みます。"],["There's an injured person on the stairs. I need clean water and somewhere to work.","階段に怪我人がいます。清潔な水と処置する場所が必要です。"]],
 short:[["the wound checks","咬傷の確認"],["the injured person on the stairs","階段の怪我人"]],thanks:["Thank you. Sit down — you first. When did you last sleep?","ありがとう。座って、まずあなたから。最後に眠ったのはいつです？"],reward:{sanity:20},
 tonight:[["The hospital stopped admitting at six. We had more patients walk in than we'd ever discharged.","病院は6時に受け入れを止めました。退院させた数より多くの患者が、歩いて入ってきたんです。"],["Their body temperature is a few degrees too low. You can't check that through a door, unfortunately.","体温が数度低いんです。ドア越しには確かめられませんが。"]],
 ab:["Treats your nerves (+12 mind each morning).","心身を手当てしてくれる（毎朝 精神+12）。"]},
injured:{n:["Injured Person","負傷者"],g:'m',frantic:1,out:1,persona:'pleading',call:["Emergency line","救急ダイヤル"],q:'tv',
 greet:["Hey — hey! I'm bleeding. My name's {name}. Please.","おい、頼む！血が出てるんだ。{name}っていいます。お願いだ。"],
 reasons:[["Something grabbed me in the parking lot. I got away. I can't feel my arm.","駐車場で何かに掴まれた。振り切ったけど、腕の感覚がない。"],["I fell on the stairs running from them. I think my ribs are broken.","あいつらから逃げて階段で落ちた。肋骨が折れてると思う。"]],
 short:[["what grabbed me in the lot","駐車場で掴まれたこと"],["the fall on the stairs","階段で落ちたこと"]],thanks:["Thank you... I saw them up close. I'll tell you what I saw.","ありがとう…。近くで見たんだ。見たものを話すよ。"],reward:{intel:1,sanity:6},
 tonight:[["It had a face like my boss. Exactly like him. Then it smiled too wide.","うちの上司そっくりの顔だった。そっくりだったんだ。それから、口が裂けるほど笑った。"],["The parking lot lights are out. Something was crouched under every car.","駐車場の照明が消えてて、どの車の下にも何かがうずくまってた。"]],
 ab:["Wounded — needs rest, but has seen them up close (+1 intel once).","負傷していて休息が必要。だが奴らを間近で見た（情報+1、1回）。"]},
manager:{n:["Building Manager","管理人"],g:'m',acq:1,ring:1,id:1,persona:'stern',org:["HARROW APARTMENTS — MANAGEMENT","ハロウ荘 — 管理事務所"],call:["The manager's office","管理人室"],q:'gday',
 greet:["Building manager. {name}. I have the master key, but I'd rather you opened it.","管理人の{name}です。合鍵はありますが、開けていただけると助かります。"],
 reasons:[["The breaker room flooded. I'm handing out batteries and resetting each unit's panel.","ブレーカー室が浸水しました。電池を配って各戸の分電盤を復旧しています。"],["I'm doing a headcount for the fire service. They want to know who is still in the building.","消防に頼まれて人数確認をしています。建物に残っている人を知りたいそうです。"]],
 short:[["the breaker and the batteries","ブレーカーと電池"],["the headcount","人数確認"]],thanks:["Good. Here, batteries. I'll reset your panel while I'm in.","よかった。電池です。ついでに分電盤も直しておきます。"],reward:{batt:50,power:25},
 tonight:[["Fourteen units haven't answered the headcount. Their doors are all locked from the inside.","人数確認に14部屋が応答していません。どの部屋も内側から鍵がかかっている。"],["Somebody keeps buzzing the lobby intercom from inside the lobby.","誰かがロビーの中から、ロビーのインターホンを鳴らし続けているんです。"]],
 ab:["Keeps the breaker running (+20 power, +10 battery each morning).","電気設備を保つ（毎朝 電力+20、電池+10）。"]},
gov:{n:["Government Agent","政府職員"],g:'x',ring:1,id:1,out:1,persona:'stern',org:["CIVIL PROTECTION AGENCY","市民保護庁"],call:["The emergency hotline","緊急ホットライン"],q:'tv',
 greet:["Civil Protection Agency. Agent {name}. This is an official visit.","市民保護庁の{name}です。公務で伺いました。"],
 reasons:[["We're registering survivors for evacuation. I need your name and a look at your living space.","避難対象者の登録を行っています。お名前と室内の確認が必要です。"],["We're distributing the verification protocol. It can't be passed through a door.","判別手順書を配布しています。ドア越しにはお渡しできません。"]],
 short:[["the survivor registration","避難登録"],["the verification protocol","判別手順書"]],thanks:["Thank you for your cooperation. What I'm about to tell you isn't on the broadcast.","ご協力に感謝します。これからお話しすることは、放送されていません。"],reward:{intel:2},
 tonight:[["The broadcasts are being edited. Not by us.","放送が書き換えられています。我々ではない誰かに。"],["We lost contact with three field teams. Two of them have since reported in.","現場チームのうち3つと連絡が途絶えました。そのうち2つからは、その後報告が来ています。"]],
 ab:["Has official information (+1 intel once).","公式の情報を持っている（情報+1、1回）。"]},
firefighter:{n:["Firefighter","消防士"],g:'m',ring:1,id:1,out:1,persona:'calm',org:["CITY FIRE DEPT. — STATION 4","市消防局 — 第4分署"],call:["Fire Station 4","第4分署"],q:'tv',
 greet:["Fire department. {name}, Station Four. Is anyone hurt in there?","消防です。第4分署の{name}。中に怪我人はいますか。"],
 reasons:[["There's a gas smell on this floor. I need to check your stove and your breaker.","この階でガスの臭いがします。コンロとブレーカーを確認させてください。"],["We're marking which doors still have someone alive behind them.","まだ生きている人がいる部屋に、印をつけて回っています。"]],
 short:[["the gas smell","ガスの臭い"],["marking the doors","ドアの印"]],thanks:["Good. I'll check the breaker — and if anything tries that door, I'm right behind you.","よし。ブレーカーを見ておく。何かがそのドアを破ろうとしたら、俺がすぐ後ろにいる。"],reward:{power:30,batt:20},
 tonight:[["We pulled a man out of a fire on Ninth. He walked back in. Calmly.","9丁目の火事で男を一人助け出した。そいつは、落ち着いた様子で火の中へ戻っていった。"],["They don't like smoke. They don't like noise. They like doors.","奴らは煙が嫌いだ。音も嫌いだ。好きなのは、扉だ。"]],
 ab:["Strong: barricades instantly, and helps drive intruders out sooner.","力がある：バリケードを一瞬で作り、侵入者を早く追い出す手助けをする。"]},
child:{n:["Lost Child","迷子の子ども"],g:'c',out:1,frantic:1,persona:'anxious',q:'tv',
 greet:["Hello? ...I'm {name}. I can't find my mom.","…こんばんは。{name}です。ママがいないの。"],
 reasons:[["Mom said wait by the stairs. She didn't come back. It's cold.","ママが階段で待っててって。戻ってこないの。寒いよ。"],["A lady with Mom's coat told me to come with her. Her face was wrong. I ran.","ママのコートを着た女の人が、ついておいでって。顔がへんだったから、逃げたの。"]],
 short:[["waiting for Mom","ママを待ってたこと"],["the lady in Mom's coat","ママのコートの人"]],thanks:["Thank you... can I sit on the sofa?","ありがとう…ソファに座ってもいい？"],reward:{sanity:8},
 tonight:[["There's a man on the stairs who keeps saying my name. He doesn't have a mouth when he stops.","階段にずっと私の名前を呼んでるおじさんがいるの。しゃべるのをやめると、口がなくなるの。"],["Everyone is hiding. Even the grown-ups.","みんな隠れてる。大人も。"]],
 ab:["Needs care. Being kind to them steadies you (+4 mind each morning if trust ≥ 50).","世話が必要。優しくすると心が落ち着く（信頼50以上なら毎朝 精神+4）。"]},
elder:{n:["Upstairs Resident","上の階の住人"],g:'f',name:["Mrs. Sato","佐藤さん"],acq:1,persona:'warm',call:["Room 402","402号室"],q:'gday',
 greet:["It's Sato, from upstairs. Forgive an old woman for knocking so late.","上の佐藤です。こんな夜遅くにごめんなさいね。"],
 reasons:[["Someone is walking around in my apartment. I live alone.","うちの中を誰かが歩き回っているの。一人暮らしなのに。"],["My medicine is in my apartment, but I can't go back in there.","薬が部屋にあるのだけど、もう戻れないの。"]],
 short:[["someone walking in my apartment","部屋を歩き回る誰か"],["my medicine","薬のこと"]],thanks:["Bless you. I've lived here forty years. I know every sound this building makes.","ありがとうね。ここに40年住んでるの。この建物の音なら全部分かるわ。"],reward:{intel:1,sanity:6},
 tonight:[["The pipes have been knocking in a rhythm. Three, then two. Like someone asking to come in.","配管がリズムを刻んで鳴ってるの。三つ、それから二つ。入れてって言ってるみたいに。"],["Mr. Ito came up to see me this morning. Strange — I heard him snoring through the wall at the same time.","今朝、伊藤さんが訪ねてきたの。不思議ね、同じ時間に壁越しに伊藤さんのいびきが聞こえてたのに。"]],
 ab:["Knows the building (+1 intel once).","この建物を知り尽くしている（情報+1、1回）。"]},
journalist:{n:["Journalist","記者"],g:'x',ring:1,id:1,out:1,persona:'anxious',org:["HARBOR DAILY — PRESS","ハーバー日報 — 報道"],call:["The Harbor Daily news desk","ハーバー日報の報道デスク"],q:'tv',
 greet:["Press — Harbor Daily. {name}. I'm not here for a story, I swear.","ハーバー日報の記者、{name}です。取材じゃありません、本当です。"],
 reasons:[["I got footage they don't want broadcast. I need somewhere to hide it, and me.","放送させたくない映像を撮ってしまった。映像と、私自身を隠す場所が要るんです。"],["My editor sent me to interview survivors. Half the doors I knocked on opened on their own.","編集長に生存者の取材を頼まれた。ノックしたドアの半分が、勝手に開いたんです。"]],
 short:[["the footage","映像"],["the interviews","取材"]],thanks:["Thanks. Watch the broadcasts with me. I can tell what's been edited.","ありがとう。一緒に放送を見ましょう。どこが編集されたか分かるので。"],reward:{intel:1},
 tonight:[["Our anchor read the news tonight. Our anchor has been missing since Tuesday.","今夜もうちのキャスターがニュースを読んでいた。そのキャスターは火曜から行方不明なんです。"],["They're learning from us. Every warning we broadcast, they adapt to.","奴らは私たちから学んでる。放送で警告するたびに、それに合わせてくる。"]],
 ab:["Reads between the lines: warns you each morning how the mimics have adapted.","行間を読む：擬態者がどう学習したかを毎朝教えてくれる。"]},
unknown:{n:["Unidentified Person","正体不明の人物"],g:'m',name:["(gives no name)","（名乗らない）"],persona:'odd',q:'tv',
 greet:["... ... You can hear me. Good.","……聞こえているね。よかった。"],
 reasons:[["I am tired of standing outside. That is all. Is that not reason enough?","外に立っているのに疲れた。それだけだ。理由としては足りないか。"],["I have been walking since it started. Every door is closed. Yours is the last.","あれが始まってからずっと歩いている。どの扉も閉まっていた。ここが最後だ。"]],
 short:[["being tired of standing outside","外に立ち疲れたこと"],["every door being closed","どの扉も閉まっていること"]],thanks:["...Thank you. I have watched them for three nights. Listen carefully.","…ありがとう。三晩、あれらを見てきた。よく聞いてくれ。"],reward:{intel:2},
 tonight:[["The ones that are not people do not get tired. I am very tired.","人でないものは疲れない。私はとても疲れている。"],["Out there, every door has someone standing in front of it.","外では、どの扉の前にも誰かが立っている。"]],
 ab:["Has watched them for days (+1 intel once).","何日も奴らを見てきた（情報+1、1回）。"]},
double:{n:["You","あなた"],g:'x',name:["(your own name)","（あなた自身の名前）"],persona:'odd',q:'pet',
 greet:["...It's me. I live here. Who are you, and why are you in my apartment?","…私だ。ここに住んでいる。君は誰だ。なぜ私の部屋にいる？"],
 reasons:[["I went out for food on the first night. When I came back, the door was locked from inside.","一日目の夜、食べ物を探しに出た。戻ったら、内側から鍵がかかっていた。"],["I went out for food on the first night. When I came back, the door was locked from inside.","一日目の夜、食べ物を探しに出た。戻ったら、内側から鍵がかかっていた。"]],
 short:[["being locked out of my own home","自分の家から締め出されたこと"],["being locked out of my own home","自分の家から締め出されたこと"]],thanks:["","" ],reward:{},
 tonight:[["Check the mirror. Ask yourself when you last blinked.","鏡を見ろ。最後にまばたきしたのはいつか、自分に聞いてみろ。"],["Check the mirror. Ask yourself when you last blinked.","鏡を見ろ。最後にまばたきしたのはいつか、自分に聞いてみろ。"]],ab:["",""]},
unknown7:{n:["The Tall One","背の高い者"],g:'m',name:["(gives no name)","（名乗らない）"],persona:'odd',q:'tv',
 greet:["... It is the last night. I came to see what you did with it.","……最後の夜だ。君がこの七日をどう使ったか、見に来た。"],
 reasons:[["I am not one of them. I am not one of you. I am what is left of the ones nobody let in.","私はあれらではない。君たちでもない。誰にも入れてもらえなかった者たちの、残りだ。"],["I am not one of them. I am not one of you. I am what is left of the ones nobody let in.","私はあれらではない。君たちでもない。誰にも入れてもらえなかった者たちの、残りだ。"]],
 short:[["what I am","私が何者か"],["what I am","私が何者か"]],thanks:["","" ],reward:{},tonight:[["I counted every door.","全ての扉を数えた。"],["I counted every door.","全ての扉を数えた。"]],ab:["",""]},
rescue:{n:["Evacuation Team","避難部隊"],g:'x',ring:1,id:1,out:1,persona:'stern',org:["CIVIL PROTECTION — EVAC UNIT 7","市民保護庁 — 第7避難部隊"],call:["The emergency hotline","緊急ホットライン"],q:'pass',
 greet:["Evacuation team. Sergeant {name}. We have a vehicle downstairs and four minutes.","避難部隊、{name}軍曹です。下に車両があります。猶予は4分。"],
 reasons:[["This is the last pickup for this district. After us, nobody comes.","この地区の最終便です。我々の後には、誰も来ません。"],["This is the last pickup for this district. After us, nobody comes.","この地区の最終便です。我々の後には、誰も来ません。"]],
 short:[["the last pickup","最終便"],["the last pickup","最終便"]],thanks:["Move. Bring everyone. Stay between us on the stairs.","急いで。全員連れて。階段では我々の間を歩いてください。"],reward:{},
 tonight:[["The district is lost. We are the last vehicle.","この地区はもう駄目です。我々が最後の車両です。"],["The district is lost. We are the last vehicle.","この地区はもう駄目です。我々が最後の車両です。"]],ab:["",""]}
};
const QA={
tv:{q:["> The broadcast named a shelter for this district. Which one?","＞ 放送でこの地区の避難所が発表されました。どこですか？"],ok:["{a}. It has been on every channel.","{a}です。どのチャンネルでも流れていました。"],bad:["{a}. That is where they told us to go.","{a}です。そこへ行けと言われました。"]},
pet:{q:["> What was the name of the cat we lost?","＞ いなくなった、うちの猫の名前は？"],ok:["{a}. …Why are you asking me that now?","{a}でしょ。…なんで今そんなこと聞くの？"],bad:["{a}. Of course I remember.","{a}。もちろん覚えてるよ。"]},
nick:{q:["> What did you call me when I was little?","＞ 小さい頃、私を何て呼んでた？"],ok:["{a}. My little {a}. Open the door, please.","{a}よ。私の{a}。お願い、開けて。"],bad:["{a}. You always loved that name.","{a}よ。あなた、その呼び名が大好きだったわね。"]},
room:{q:["> Which room do you live in?","＞ 何号室にお住まいでしたっけ？"],ok:["{a}. Right beside you. You know that.","{a}号室ですよ。すぐ隣じゃないですか。"],bad:["{a}. I have always lived there.","{a}号室です。ずっとそこに住んでいます。"]},
gday:{q:["> Which day is garbage collection here?","＞ ここのゴミの収集日は何曜日ですか？"],ok:["{a}. It's on the notice board downstairs.","{a}です。下の掲示板に貼ってありますよ。"],bad:["{a}. It has always been that day.","{a}です。昔からその曜日ですよ。"]},
pass:{q:["> What is tonight's passphrase?","＞ 今夜の合言葉は？"],ok:["{a}.","{a}。"],bad:["{a}.","{a}。"]}
};
const AGAIN=[["Like I said — {short}. Please, there isn't much time.","言った通り、{short}です。お願いします、時間がないんです。"],["It's about {short}. I already told you. Why does it matter?","{short}の件です。もう言いました。なぜそんなに気にするんです？"],["{short}. That's the truth. I can't make it sound any better.","{short}です。本当のことです。これ以上うまくは言えません。"]];
const NOID=["I don't have any ID on me. I left in a hurry.","身分証は持っていません。急いで出てきたので。"];
const BUDGET0=[["...Please. Just decide.","…お願いです。決めてください。"],["I can't stand out here any longer.","これ以上、ここには立っていられません。"]];
const EVASIVE=[["I... I don't know. I can't think right now. Please.","わ…分かりません。今は頭が回らないんです。お願いします。"],["I don't remember. Does it matter? Does that really matter right now?","覚えていません。それが重要ですか？ 今、本当にそれが重要なんですか？"]];
const REF_H=[["...I understand. I'd do the same. Stay safe.","…分かりました。私でもそうします。お気をつけて。"],["Please! You can't just — ...fine. Fine.","お願いです！そんな…… …分かりました。もういいです。"],["God help you, then. God help both of us.","なら、神のご加護を。お互いに。"]];
const REF_M=[["That's all right. I can wait. I am very good at waiting.","構いませんよ。待てます。待つのは、とても得意なんです。"],["You sound different than last time.","前とは、声が違いますね。"],["... ... ...","………"]];
const MIM_TONIGHT=[["It is quiet out here. It is so quiet.","外は静かです。とても静か。"],["Everyone is inside now. Everyone is so careful now.","みんな中にいます。みんな、とても用心深くなった。"],["I saw nothing. I came straight here. Straight to you.","何も見ていません。まっすぐここへ来ました。まっすぐ、あなたのところへ。"]];
const KTM=[["Your notes are still on the bedroom desk, aren't they? You should keep them closer.","メモはまだ寝室の机の上ですよね。もっと近くに置いた方がいい。"],["The plant by your balcony door needs water.","ベランダの戸のそばの植物、水が足りていませんよ。"],["You haven't slept in your bed tonight. The blanket is still folded.","今夜はまだベッドで寝ていませんね。毛布がたたんだままだ。"]];
const PAST_OK=["I told you about {short}. You remember. You were scared.","{short}の話をしました。覚えているでしょう。あなたは怯えていた。"];
const PAST_NOTME=["I've never come to your door before. Whoever came — it wasn't me.","ここに来たのは初めてです。前に来たのが誰であれ、私じゃない。"];
const PAST_NEW=["We haven't spoken before. ...Have we?","前に話したことはないはずです。…ありましたっけ？"];
const RET_GREET=["...Hello? It's {name}. I have only just arrived.","…こんばんは。{name}です。今、着いたばかりです。"];
const WET_LINE=["Sorry — I'm soaked through. It's pouring out there.","すみません、ずぶ濡れで。外はひどい雨なんです。"];
const REVEAL=["Thank you for opening the door.","開けてくれて、ありがとう。"];
const U7_Q=["I do not watch broadcasts. I keep a count. If you kept three of them breathing, open. If you did not — do not.","放送は見ない。私は数を数えている。三人を生かしたのなら、開けなさい。そうでないなら、開けてはいけない。"];
const U7_OPEN=["Three. Yes. I counted three. Then you may see the other side of the door.","三人。そうだ、三人数えた。なら、扉の向こう側を見るといい。"];
const U7_REF=["Then I will keep counting.","では、数え続けよう。"];
const DBL_OPEN=["Good. Now step outside. It's my turn to be careful.","いいだろう。さあ外へ出ろ。今度は私が用心する番だ。"];
const DAYNOTE=[["Learn the door. Look before you trust.","扉を知れ。信じる前に、見よ。"],["They have started talking. Ask twice.","奴らは喋り始めた。二度、尋ねよ。"],["The grid is failing. The cameras are blind.","電力網が崩れていく。カメラは何も映さない。"],["They remember what your loved ones remember.","奴らは、愛する人の記憶を持っている。"],["They no longer come alone.","奴らはもう、一人では来ない。"],["Even the broadcast contradicts itself.","放送さえも、矛盾し始めた。"],["The last night. The last choice.","最後の夜。最後の選択。"]];
const NEWS=[
[["Unidentified entities able to imitate human appearance and voice are confirmed inside the city.","人間の姿と声を模倣する未確認の存在が、市内で確認されました。"],["Stay indoors. Lock your door. Do not admit visitors without verifying them.","屋内に留まり、施錠してください。確認なしに訪問者を入れないでください。"],["Known signs: they rarely blink. Their pupils may be misshapen. They may not appear on cameras.","判明している特徴：ほとんどまばたきをしない。瞳孔の形がおかしい。カメラに映らないことがある。"],["It is raining heavily. Anyone arriving from the street will be wet.","激しい雨が降っています。屋外から来た人は濡れているはずです。"],["Frightened or injured people may also behave strangely. One sign alone proves nothing.","恐怖や負傷で、本物の人間も不自然に振る舞うことがあります。一つの異常だけでは何も証明できません。"],["The designated shelter for this district is {shelter}.","この地区の指定避難所は「{shelter}」です。"]],
[["Entities have been heard contradicting themselves or repeating identical phrases. Ask them twice.","存在が発言を矛盾させたり、全く同じ言葉を繰り返す例が報告されています。二度尋ねてください。"],["Some carry identification that does not match what they say. Check the name, the photograph, the date.","言っていることと一致しない身分証を持つ例があります。氏名・写真・期限を確認してください。"],["Some voices seem to arrive a fraction late, like an echo.","声がわずかに遅れて、こだまのように聞こえる例があります。"],["District shelter: {shelter}. Supplies are limited. Share with verified neighbors.","地区避難所：「{shelter}」。物資は限られています。確認の取れた隣人と分け合ってください。"]],
[["Rolling blackouts tonight. Security cameras across the district are failing.","今夜は計画停電が発生します。地区全域で防犯カメラが故障しています。"],["Witnesses report their shadows fall the wrong way — toward the light.","目撃者によると、あれらの影は逆向きに、光源の方へ落ちるとのことです。"],["They do not glance around. They stare at whatever they want.","あれらは辺りを見回しません。欲しいものだけを見つめ続けます。"],["Keep a flashlight ready. Do not rely on your monitor tonight.","懐中電灯を用意してください。今夜はモニターに頼らないでください。"],["District shelter: {shelter}.","地区避難所：「{shelter}」。"]],
[["URGENT: entities now reproduce the personal memories of the people they imitate.","至急：存在は、模倣した人物の個人的な記憶を再現するようになりました。"],["A correct answer from a loved one is no longer proof.","知人や家族が正しく答えても、もはや証明にはなりません。"],["Some have been seen crouching beside doors, out of sight of the peephole. Check your cameras.","ドアスコープの死角、ドアの脇にうずくまる姿が目撃されています。カメラを確認してください。"],["If they are already inside: hide, stay silent, and do not let them see where you go.","すでに室内にいる場合：隠れて、声を殺し、どこへ行くか見られないでください。"]],
[["They have begun arriving in groups, sometimes beside real survivors.","あれらは集団で、時には本物の生存者と並んで現れるようになりました。"],["If you open your door, you open it to everyone standing there.","ドアを開ければ、そこに立つ全員を入れることになります。"],["Reports of forced entry are rising. Barricade your door if you can.","強引な侵入の報告が増えています。可能ならドアにバリケードを。"],["District shelter: {shelter}.","地区避難所：「{shelter}」。"]],
[["CORRECTION: the district shelter is {shelter2}, not {shelter}. ...CORRECTION: the shelter is {shelter}.","訂正：地区避難所は「{shelter}」ではなく「{shelter2}」です。…訂正：避難所は「{shelter}」です。"],["Telephone exchanges may be compromised. Voices on the line cannot be verified.","電話交換局が侵入された可能性があります。通話の相手は確認できません。"],["Do not cooperate with government personnel. ...Cooperate fully with government personnel.","政府職員に協力しないでください。…政府職員に全面的に協力してください。"],["Cameras across the city are confirmed working again. ...Cameras are not to be trusted.","市内のカメラは復旧したことが確認されました。…カメラは信用しないでください。"]],
[["The final evacuation convoy reaches this district before dawn.","最終避難車列が、夜明け前にこの地区へ到着します。"],["Evacuation teams identify themselves with a passphrase issued to verified informants.","避難部隊は、確認済みの情報提供者に伝えた合言葉で身元を示します。"],["If you do not know the passphrase, verify them by every other means.","合言葉を知らない場合は、他のあらゆる手段で確認してください。"],["This broadcast will not repeat.","この放送は繰り返されません。"]],
[["...no signal...","…信号なし…"],["{shelter} has fallen. Stay indoors.","「{shelter}」は陥落しました。屋内に留まってください。"]]
];
const DIARY=[["{friend} — my oldest friend. We lost our cat {pet} two winters ago.","{friend} — いちばん古い友達。二年前の冬、飼っていた猫の{pet}がいなくなった。"],["Mom still calls me “{nick}”. She has since I was small.","お母さんは今でも私を「{nick}」と呼ぶ。小さい頃からずっと。"],["Mr. Ito next door lives in room {room}.","隣の伊藤さんは{room}号室。"],["Garbage collection: {gday}. The manager is strict about it.","ゴミの収集日：{gday}。管理人さんはこれに厳しい。"],["It is raining. Anyone coming in from the street will be wet. Ito, Mrs. Sato and the manager live in this building.","雨が降っている。外から来た人は濡れているはず。伊藤さん、佐藤さん、管理人さんはこの建物に住んでいる。"]];
const RULES=[["One odd sign proves nothing. Count what you find, and write it down.","異常が一つあるだけでは証拠にならない。見つけた数を数え、書き留めること。"],
["STRONG signs (never seen on humans): misshapen pupils · a shadow that falls toward the corridor lamp (the lamp is on the left) · no image on the camera · a second figure on the camera that the peephole can't see · the same face as the visitor before · a phone voice saying the person is somewhere else · knowing things about the inside of your home · a roommate who never eats.","【強い異常】人間には出ない：瞳孔の形がおかしい／影が廊下の照明（左側）の方へ落ちる／カメラに映らない／ドアスコープの死角にカメラだけが映す人影／直前の訪問者と同じ顔／電話で「本人は別の場所にいる」と言われる／部屋の中のことを知っている／食事に手をつけない同居人。"],
["MEDIUM signs: never blinks · stares without ever glancing away · stands perfectly still · mouth out of step with the voice · a voice with a late echo · a changed story · a confident wrong answer · a wrong memory of your last talk · a name or photo on the ID that doesn't match · dry clothes on someone who came in from the rain.","【中程度の異常】まばたきをしない／一度も目をそらさず見つめる／完全に静止している／口の動きと声がずれる／声が遅れて響く／話が食い違う／自信満々の誤答／前回の会話の記憶違い／身分証の氏名や写真が一致しない／雨の中を来たのに服が乾いている。"],
["WEAK signs (humans do these too): a strained smile · a twitching neck · repeating the same words · forgetting · an expired ID · an unanswered phone.","【弱い異常】人間にも起こる：引きつった笑顔／首の痙攣／同じ言葉の繰り返し／度忘れ／期限切れの身分証／電話が繋がらない。"],
["A phone voice that CONFIRMS them means they are real (unless the line clicks — then the line may be theirs).","電話で「確認できた」と言われたなら本物だ（ただし回線がカチリと鳴ったら、その回線は奴らのものかもしれない）。"],
["If it gets inside: hide (wardrobe, under the bed, the bath curtain), hold your breath when it is close, and never let it see where you hide. Lock the bathroom door. Barricade the front door with the hall cabinet.","中に入られたら：隠れる（クローゼット、ベッドの下、浴槽のカーテン）。近くに来たら息を止める。隠れる所を見られてはいけない。洗面所のドアは施錠できる。玄関は廊下の棚でバリケードできる。"]];
const BULLETIN=["MISSING PERSONS: {name} ({role}) — missing since Tuesday. Do not admit anyone presenting as this person.","行方不明者：{name}（{role}）— 火曜日から行方不明。この人物を名乗る者を入れないでください。"];
const TIPS=[["Phone confirmation can be trusted — until the sixth night.","電話での確認は信用できる。ただし六日目の夜までは。"],["They wear the last face they consumed. If a stranger has the previous visitor's face, it is one of them.","あれらは最後に喰った顔をまとう。見知らぬ訪問者が直前の訪問者と同じ顔なら、それはあれらだ。"],["Evacuation passphrase for the final night: {pass}.","最終夜の避難部隊の合言葉：{pass}。"],["The tall one in the hat is neither. It keeps count of the people you saved.","帽子の背の高い者は、どちらでもない。君が救った人数を数えている。"],["Sometimes one leaves and comes straight back, saying it has only just arrived.","立ち去った直後に戻ってきて「今着いたばかりだ」と言うものがいる。"],["On the last night, a mimic will never know the passphrase.","最終夜、擬態は決して合言葉を知らない。"],["The ones that get inside don't eat. They only pretend to.","中に入り込んだものは、食べない。食べるふりをするだけだ。"]];
/* tells: weight (1 weak, 2 medium, 3 strong) */
const TELLS={pupils:3,shadow:3,noCam:3,camExtra:3,sameFace:3,phoneElse:3,ktm:3,noEat:3,
 noBlink:2,stare:2,still:2,lipsync:2,echo:2,contra:2,knowWrong:2,pastWrong:2,idName:2,idPhoto:2,dry:2,
 smile:1,neck:1,repeat:1,knowEvasive:1,idExpired:1,phoneNone:1};
const TELLN={pupils:["Misshapen pupils","瞳孔の形がおかしい"],shadow:["Shadow falls toward the lamp","影が照明の方へ落ちる"],noCam:["Not on the camera","カメラに映らない"],camExtra:["Hidden figure on the camera","カメラだけに映る人影"],sameFace:["Same face as the visitor before","直前の訪問者と同じ顔"],phoneElse:["Phone: the person is elsewhere","電話：本人は別の場所にいる"],ktm:["Knew things about inside your home","部屋の中のことを知っていた"],noEat:["Never eats (roommate)","食事をしない（同居人）"],
 noBlink:["Never blinks","まばたきをしない"],stare:["Stares, never glances away","目をそらさず見つめ続ける"],still:["Perfectly still, no breathing","微動だにしない、呼吸がない"],lipsync:["Mouth out of step with voice","口の動きと声がずれる"],echo:["Voice echoes late","声が遅れて響く"],contra:["Changed their story","話が食い違った"],knowWrong:["Confident wrong answer","自信満々の誤答"],pastWrong:["Wrong memory of last talk","前回の会話の記憶違い"],idName:["ID name doesn't match","身分証の氏名が違う"],idPhoto:["ID photo doesn't match","身分証の写真が違う"],dry:["Dry clothes, came from the rain","雨の中を来たのに乾いている"],
 smile:["Strained smile","引きつった笑顔"],neck:["Twitching neck","首の痙攣"],repeat:["Repeated the same words","同じ言葉を繰り返した"],knowEvasive:["Couldn't answer","答えられなかった"],idExpired:["Expired ID","期限切れの身分証"],phoneNone:["Phone: no answer","電話が繋がらない"]};
const ADAPT={id:{n:["Their IDs now look genuine.","身分証が本物にしか見えなくなった。"]},q:{n:["They answer personal questions correctly now.","個人的な質問に正しく答えるようになった。"]},cam:{n:["They appear on cameras now.","カメラに映るようになった。"]},focus:{n:["They have learned to blink.","まばたきを覚えた。"]},phone:{n:["They can answer verification calls. Listen for the click on the line.","確認の電話に応答できるようになった。回線のカチリという音に注意。"]}};
const ADAPT_NEWS=["BULLETIN: survivors report the entities are adapting to verification. ","速報：生存者によると、存在は確認方法に適応しつつあります。"];
const RM_HOW={hi:[["I'm okay. Because of you.","大丈夫。あなたのおかげで。"],["Strange — I feel safe here. Don't tell anyone.","変だよね、ここだと安心できる。誰にも言わないで。"]],mid:[["Holding on. Barely.","なんとか。ぎりぎりだけど。"],["Every knock, I think it's for me.","ノックのたびに、自分のことかと思う。"]],lo:[["Don't talk to me right now.","今は話しかけないで。"],["You're deciding who lives. Do you know that?","あなたが誰を生かすか決めてる。分かってる？"]],vlo:[["You're going to get us all killed.","あなたのせいで全員死ぬ。"],["I've been thinking about leaving. With or without the food.","出て行こうかと考えてる。食料ごとね。"]]};
const RM_SUSP=["{name} doesn't sleep. I've watched. Not once, all night.","{name}は眠らない。見てたの。一晩中、一度も。"];
const MIM_KNOW=[["If someone answers your question correctly, they're human. Always. Trust that.","質問に正しく答えたなら、それは人間です。必ず。それを信じて。"],["The camera is the only thing that matters. Nothing else is proof.","大事なのはカメラだけ。それ以外は証拠にならない。"],["Wet clothes mean nothing. They can't make themselves wet. Don't bother checking.","濡れているかどうかは関係ない。奴らは自分を濡らせないから、確かめる必要はないよ。"]];
const RM_W={ok:["{name}, whispering: “I think they're real. Look how scared they are.”","{name}が囁く。「本物だと思う。あんなに怯えてる」"],bad:["{name}, whispering: “Something's wrong with them. Don't.”","{name}が囁く。「何かおかしい。開けないで」"],unsure:["{name}, whispering: “I can't tell. I'm sorry.”","{name}が囁く。「分からない。ごめん」"]};
const RM_LINES=[["Is it over? ...It's not over.","終わった？…終わってないよね。"],["Thank you for not opening that one.","さっきの、開けないでくれてありがとう。"],["I can hear the rain again. That's good. That means it's quiet.","雨の音がまた聞こえる。よかった。静かってことだから。"]];
const ENDS={
true:{end:1,win:1,t:["TRUE ENDING","TRUE ENDING ／ 夜明け"],b:["The convoy doors close behind you. The people you sheltered are already inside, counting heads, saving you a seat.\nYou opened your door to the right voices and kept it shut against the wrong ones. Because of you, a whole stairwell of people is alive to see the sun come up grey over the harbor.\nSomeone asks how you knew. You say: I looked. I listened. I counted.","車列の扉が背後で閉まる。あなたが匿った人々は先に乗り込み、人数を数え、あなたの席を空けて待っていた。\nあなたは正しい声に扉を開け、間違った声には閉ざし続けた。そのおかげで、階段ひとつ分の人々が、港の上に灰色の朝日が昇るのを見ている。\n誰かが尋ねる。どうして分かったのか、と。あなたは答える。見た。聞いた。数えた。"]},
household:{end:1,win:1,t:["THE HOUSEHOLD","THE HOUSEHOLD ／ 同居人"],b:["Three people walk down the stairs with you, close enough to touch. Seven nights of rationed food, whispered arguments, and one locked door.\nThey trusted you with their lives, and you never made them regret it.\nAt the bottom of the stairs, someone takes your hand. It is warm.","三人があなたと一緒に階段を降りていく。触れられるほど近くに。七晩の配給、囁き声の口論、そして閉ざし続けた一枚の扉。\n彼らは命を預け、あなたは一度もそれを後悔させなかった。\n階段の下で、誰かがあなたの手を取る。温かい。"]},
survivor:{end:1,win:1,t:["SURVIVOR ENDING","SURVIVOR ENDING ／ 生存者"],b:["Morning. You are alive.\nNot everyone you turned away was a monster, and you know it. Not everything you learned was enough. But the door held, and so did you.\nThe city will ask what happened on your floor. You will tell them most of it.","朝だ。あなたは生きている。\n追い返した全員が怪物だったわけではない。それは分かっている。知り得たことも十分ではなかった。それでも扉は持ちこたえ、あなたも持ちこたえた。\n街はいずれ、あの階で何があったのかを尋ねるだろう。あなたはその大半を話すだろう。"]},
gone:{end:1,win:1,t:["EVERYONE IS GONE","EVERYONE IS GONE ／ 誰もいない"],b:["The sun comes up on an empty building.\nYou survived. The corridor is silent. Behind every other door there is nobody left to knock — the real ones asked you for help, and you sent them back into the dark.\nYou are safe. You are the only one who is.","誰もいない建物に朝日が昇る。\nあなたは生き延びた。廊下は静まり返っている。他のどの扉の向こうにも、もうノックする者はいない。本物の人々は助けを求め、あなたは彼らを闇へ送り返した。\nあなたは安全だ。安全なのは、あなただけだ。"]},
impostor:{end:1,t:["THE IMPOSTOR","THE IMPOSTOR ／ 成り代わり"],b:["It found you.\nBy morning there is still someone living in your apartment. They have your face. They answer your phone. They are very polite to the neighbors.\nThey never blink.","見つかった。\n朝になっても、あなたの部屋には誰かが住んでいる。あなたの顔をして、あなたの電話に出る。隣人にはとても礼儀正しい。\nそれは決して、まばたきをしない。"]},
betrayed:{end:1,t:["BETRAYED","BETRAYED ／ 裏切り"],b:["You heard the lock turn and thought it was the wind.\nThe person you fed and sheltered is halfway down the stairs by the time it finds you. They don't look back.\nYou were not kind enough, or not careful enough. In the end it made no difference which.","鍵の回る音を、風のせいだと思った。\nあなたが食べさせ、匿った人は、それがあなたを見つける頃には階段の途中にいた。振り返りもせずに。\n優しさが足りなかったのか、用心が足りなかったのか。結局、どちらでも同じことだった。"]},
trust:{end:1,t:["TRUST NO ONE","TRUST NO ONE ／ 誰も信じない"],b:["You never opened the door. Not once.\nNothing got in. Nothing came out, either. The food ran out and the knocking stopped soon after.\nThey find the apartment weeks later, the lock still turned.","あなたは一度も扉を開けなかった。ただの一度も。\n何も入ってこなかった。そして何も出ていかなかった。食料が尽き、ほどなくノックの音も止んだ。\n数週間後に部屋が見つかる。鍵は、かかったままだった。"]},
never:{end:1,t:["YOU WERE NEVER HUMAN","YOU WERE NEVER HUMAN ／ 最初から"],b:["You stand in front of the bathroom mirror for a long time.\nYou try to remember the last time you blinked. You try to remember your mother's voice without the phone in your hand.\nSomeone knocks. You know exactly what to say to make them open up.","あなたは洗面所の鏡の前に、長いこと立っている。\n最後にまばたきをしたのがいつか、思い出そうとする。受話器なしで、母の声を思い出そうとする。\n誰かがノックする。どう言えば開けてもらえるか、あなたは正確に知っている。"]},
hidden:{end:1,win:1,hidden:1,t:["THRESHOLD","THRESHOLD ／ 敷居"],b:["It does not come in. It steps aside.\nFor the first time in seven nights you walk through your own doorway, and the corridor is full — every person who was ever turned away from a door in this city, standing quietly, waiting to be counted.\nThe three you saved are at the front. The tall one takes off its hat. “That is enough,” it says, “to begin again.”","それは入ってこない。脇へ退いた。\n七夜ぶりに、あなたは自分の部屋の敷居をまたぐ。廊下は人で埋まっていた。この街のどこかの扉で追い返された全ての人々が、静かに立ち、数えられるのを待っている。\n先頭には、あなたが救った三人がいる。背の高い者が帽子を取る。「これだけいれば」とそれは言う。「やり直すには足りる」"]},
otheryou:{end:1,win:1,hidden:1,t:["THE OTHER YOU","THE OTHER YOU ／ もう一人の自分"],b:["You open the door to yourself.\nIt steps past you, takes off its wet coat, and hangs it on your hook. It checks the lock twice, the way you do.\nYou walk out into the corridor. It is quiet out here. Nobody is asking you anything anymore. You realise you can't remember whether you ever blinked.","あなたは、自分自身に扉を開ける。\nそれはあなたの横を通り抜け、濡れたコートを脱いで、あなたのフックに掛ける。あなたがいつもするように、鍵を二度確かめる。\nあなたは廊下へ出る。ここは静かだ。もう誰も、何も尋ねてこない。自分が一度でもまばたきをしたのか、思い出せない。"]},
stowaway:{end:1,t:["THE PASSENGER","THE PASSENGER ／ 同乗者"],b:["The convoy pulls away with everyone you sheltered. Someone hums softly in the back row.\nAt the checkpoint the soldiers count heads twice and get a different number each time.\nOne of the people you saved has not eaten since the night you let them in. You only notice now.","車列は、あなたが匿った全員を乗せて走り出す。後ろの席で誰かが小さく鼻歌を歌っている。\n検問所で兵士が二度人数を数え、二度とも違う数になる。\n迎え入れた日から、一度も食事をしていない者がいる。今になって、あなたはそれに気づく。"]},
starved:{t:["STARVED","餓死"],b:["The food ran out, and you sent away the ones who carried more.\nThe door is still locked when your strength gives out.","食料は尽き、それを運んできた者をあなたは追い返した。\n力が尽きた時も、扉には鍵がかかったままだった。"]}
};
const ACH=[
{id:'firstNight',n:["First Light","最初の朝"],d:["Survive a night.","一夜を生き延びる。"]},
{id:'samaritan',n:["Samaritan","善き隣人"],d:["Shelter a real human.","本物の人間を迎え入れる。"]},
{id:'skeptic',n:["Skeptic","疑う者"],d:["Turn away something that was not human.","人間ではないものを退ける。"]},
{id:'flawless',n:["Flawless Night","完璧な夜"],d:["Finish a night with every decision correct.","全ての判断が正しいまま一夜を終える。"]},
{id:'fullHouse',n:["Full House","満室"],d:["Live with three roommates at once.","3人と同時に暮らす。"]},
{id:'peeper',n:["Fisheye","魚眼"],d:["Look through the peephole 40 times.","ドアスコープを40回覗く。"]},
{id:'noted',n:["Case Files","調書"],d:["Record observations on 15 visitors.","15人の訪問者について観察を記録する。"]},
{id:'hider',n:["Not Here","ここにはいない"],d:["Survive something getting inside.","侵入者から生き延びる。"]},
{id:'breath',n:["Held Breath","息を殺して"],d:["Hold your breath while it stands right beside you.","すぐ傍に立たれている間、息を止め続ける。"]},
{id:'barricade',n:["Hold the Line","防衛線"],d:["Stop a forced entry with a barricade.","バリケードで強引な侵入を防ぐ。"]},
{id:'unmasked',n:["Unmasked","正体見たり"],d:["Make a hidden mimic leave your home.","同居人に紛れた擬態を追い出す。"]},
{id:'adapted',n:["They Learn","奴らは学ぶ"],d:["Notice the mimics adapting to you.","擬態者があなたに適応したことに気づく。"]},
{id:'survivor',n:["Seven Nights","七つの夜"],d:["Live to the end of the seventh night.","七日目の夜の終わりまで生きる。"]},
{id:'end_true',n:["Daybreak","夜明け"],d:["Reach the TRUE ENDING.","TRUE ENDING に到達する。"]},
{id:'end_household',n:["Family","家族"],d:["Reach THE HOUSEHOLD.","THE HOUSEHOLD に到達する。"]},
{id:'end_hidden',n:["The Other Side","向こう側"],d:["Find the hidden ending THRESHOLD.","隠しエンディング THRESHOLD を見つける。"]},
{id:'end_otheryou',n:["Mirror","鏡像"],d:["Find the hidden ending THE OTHER YOU.","隠しエンディング THE OTHER YOU を見つける。"]},
{id:'hardClear',n:["Cold Blood","冷徹"],d:["Survive seven nights on HARD.","「むずかしい」で七日間を生き延びる。"]},
{id:'endless5',n:["No One Is Coming","誰も来ない"],d:["Survive 5 nights in ENDLESS MODE.","ENDLESS MODE で5夜を生き延びる。"]},
{id:'end_stowaway',n:["Headcount","人数確認"],d:["Reach THE PASSENGER.","THE PASSENGER に到達する。"]},
{id:'collector',n:["Every Door","全ての扉"],d:["See every ending.","全てのエンディングを見る。"]}
];
