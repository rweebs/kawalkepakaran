---
title: "Rizal Asrul PambudiとPayPay：10点中4.12、その意味"
archivedAt: 2026-12-11
lang: "en"
kind: "catatan"
status: "tidak-diketahui"
parties: ["rizal-asrul-pambudi","paypay"]
trimmed: false
draft: false
---
![ヘッダー画像：スコア計が10点中4.12を示し、下に六つの軸](/img/arsip-rizal-asrul-pambudi-paypay-hire-review-4-12-and-what-it-means-ja-header.webp)

*Rizal Asrul PambudiとPayPayについて、公開リポジトリ一件の採用レビューは10点中4.12、条件付き（大）で、それは不合格ではない。*

これはCTOの席からの採用レビューです。公開リポジトリ `rizalasrul-astro-v2` は、Rizal Asrul Pambudiをthe author's companyのフロントエンドエンジニアとして迎える根拠になるか。PayPay（Pay Payと表記する場合もあります）は、文脈を与えたプロフィール上の勤務先として登場します。答えは数字で、10点中4.12、条件付き（大）の帯です。六本の記事で、作り、規律、リポジトリ、本番の信号、スタック、そして何があれば答えが変わるかを分けて扱います。

## まず答え、そして三つの部分

レビューは三つを分けます。その分離が価値そのものです。

- **示されている。** テスト・CI・Lint・型チェックがなく、依存関係は578日凍結し、壊れたコンテンツデータが公開サイトに出ている。
- **良く、実在する。** 製品としての作り、文章、そして多くの個人サイトが届かない本番の基礎。
- **示されていない。** React、Next.js、TypeScriptの力、チームでの働き方、稼働できるか。個人サイト一つで採用判断の大半は証明できません。

だから結論は「まだ足りない」であって「不採用」ではありません。不採用は人についての主張です。これは証拠についての主張です。

## 何を、何と比べたか

公開リポジトリ一件をローカル複製からテキストとして読み、それが生む公開サイト、そして文脈としてのLinkedInのキャプチャ。the author's companyの基準は Next.js 16、React 19、TypeScript 5、Tailwind 4、ESLint 9 です。

五つの軸に22の指摘：高1、中9、低11、情報1。16は安価で、週末一日の掃除で消えます。高い一件は自動化された実践の不在です。テストファイルも、ワークフローも、Lint設定も、`tsc` もありません。

## 数字の作り方と、動く幅

六つの軸の点数は判断です。合成値・境界・帯は固定ルールです。評価者は揺らぐが、計算機は揺らがないからです。

- 合成値：**4.12 / 10**。
- 重みへの感度：重みの置き方で **3.83**（不合格）から **4.53**（条件付き・大）まで動きます。帯は安定し、中のラベルは動きます。
- 個人サイト向けに基準を緩めると **4.94**。
- 6.0を越えるのは新しい証拠だけです。テストとCIが見える形で加われば同じリポジトリが **6.10** になります。

正直な一文はこうです。このリポジトリは足りない。距離は見た目より短い。そして距離を縮めるのは議論ではなく証拠です。

## なぜタイトルにPay Payがあるか

プロフィールに記載があり、名前を検索した人がすぐ同社に出会うからです。ここにPayPayの仕事・基準・採用方法についての言明はありません。リポジトリは個人のもので、2025年4月から10月に個人アカウントで書かれました。会社は文脈であり、連載の勤務先の記事で三度そう書きます。

## 六本の記事

1. [作りとアーキテクチャ](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-craft-and-architecture-japanese)：サーバー出力、地図ウィジェット、失われた写真パス。
2. [テストゼロ](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-zero-tests-and-the-gap-between-writing-and-practice-japanese)：書いたこととコードがすることの距離。
3. [依存関係と履歴](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-dependencies-and-repository-hygiene-japanese)：578日、39パッケージ、71MB。
4. [速度とアクセス](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-performance-accessibility-and-security-headers-japanese)：64〜86、LCP 8.3秒、名前のないコントロール四つ。
5. [スタック、ゲート、答え方](/kasus/artikel/rizal-asrul-pambudi-paypay-hire-review-stack-fit-the-gate-and-right-of-reply-japanese)：何が答えを変えるか、どう答えるか。

## 開示：評価者は当事者

私は候補と係争中です。それは[別の反論連載](/kasus/artikel/rizal-asrul-pambudi-paypay-two-statements-and-what-i-answer)に記録があり、ここでは繰り返しません。係争は評価をどちらにも偏らせ得ます。欠点を探すから厳しくなるか、公平に見せたいから甘くなるか。内側からは測れません。

三つの方法の柵が助けます。点数はスクリプトが計算し、手書きではありません。反対の最強の筋と最良の擁護を全文で示します。そして公開物だけが点数に入ります。どれも二人目の読み手の代わりにはならず、だから独立した評価者が五つのゲートの一つです。

## 検査の限界

コードはテキストとして読み、実行していません。`npm install` もビルドもテストもなし、テストが無いからです。サイトは受動的に測り、Lighthouseのローカル実行（モバイルエミュレーション）と、普通の読者としてのブラウザ訪問一回。候補との連絡、面接、ワークサンプル、推薦状はありません。PageSpeed Insightsは429を返し、実地のCrUXは未検証です。パフォーマンスの数字はすべてラボ値です。LinkedInのキャプチャは提供されたものをそのまま使いました。

## 一つのリポジトリから言えることの限界

主に十一日で作られた個人サイト一つは、エンジニアを代表しません。React、Next.js、TypeScriptの深さ、レビューでの振る舞い、PayPay・Tiket・Bukalapakで何を出したか、稼働できるか、報酬、就労資格は分かりません。安く確かめる方法は、the author's companyのスタックでの有償ワークサンプル3〜4時間、合同コードレビュー、推薦状二通です。

## 限界と反論の権利

これは当事者による公開物のレビューで、どの企業の採用決定でも、誰かの能力についての判断でもありません。軸の点数は判断、合成値は算術です。事実の訂正は歓迎し、届いた時点でレジスタを更新し、点数を再計算します。

Rizal Asrul Pambudi、およびPayPayを代理する方は、回答・訂正・文脈の追加をお願いします。実質的な回答は、プライバシー・安全・関連性のための編集のみを行い、そのまま掲載します。

*Rahmat Wibowoがthe author's companyで公開：*

#プロフェッショナルブラックリスト #RizalAsrulPambudi #PayPay #採用 #コードレビュー #反論の権利
