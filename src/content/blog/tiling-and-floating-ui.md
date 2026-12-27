---
title: "タイル型とフローティング型 — 浮遊し始めるUI（PC編）"
description: "Googleのサービスはまるで生物のように日々絶え間ないUIの変更が加えられています。その変更の中にはMaterial Design 3への対応といった大々的なものもあれば、色味の修正といった簡単なものまで様々です。特にYouTubeのUIはGoogleでありながらコンテンツプラットフォームとして独自の立ち位置を得ている先駆者です。そんなYouTubeが先日行ったアップデートが個人的に興味深いものであったため、今回はこのアップデートについて深堀って行こうと思います。  YouTubeのミニプレイヤー  YouTubeは2024年7月頃に、動画再生時に他の画面に移動した際に動画を継続して"
pubDate: 2024-12-22T21:04:17.000+09:00
lang: ja
---

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/cover.webp" alt="見出し画像" width="1280" height="670" decoding="async">
</figure>

Googleのサービスはまるで生物のように日々絶え間ないUIの変更が加えられています。その変更の中にはMaterial Design 3への対応といった大々的なものもあれば、色味の修正といった簡単なものまで様々です。特にYouTubeのUIはGoogleでありながらコンテンツプラットフォームとして独自の立ち位置を得ている先駆者です。そんなYouTubeが先日行ったアップデートが個人的に興味深いものであったため、今回はこのアップデートについて深堀って行こうと思います。

<h2 id="41850ea6-103e-4bcf-bf43-74eeaf4bc60c">YouTubeのミニプレイヤー</h2>

YouTubeは2024年7月頃に、動画再生時に他の画面に移動した際に動画を継続して流すためのUIを既存の下部バーの形からピクチャー・イン・ピクチャー（以下、PiP）形式のミニプレイヤーに変更しました。

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/youtube-miniplayer.webp" alt="" width="620" height="689" loading="lazy" decoding="async">
  <figcaption>左が変更前、右が変更後 <a href="https://www.androidauthority.com/youtube-miniplayer-upgrade-3464699/" rel="nofollow noopener" target="_blank">YouTube's mini-player is getting a major picture-in-picture upgrade</a></figcaption>
</figure>

正直、数年前に発表された<a href="https://note.com/ritar/n/n0f6aad6c2560" rel="nofollow noopener" target="_blank">「アンビエントモード」</a>に比べたら些細な変化です。しかしながら、自分はこの変更がなぜかすごく心に残っていました。この心残りを自分なりに解釈した結果、コンピュータが登場してから今日、はたまた未来のUIに至るまで通底する二項対立について考えました。今回はこれについて記していきます。軽く要点を述べると **UIには「フローティング型とタイル型」の二項対立が常に存在している** と考えています。これはUIが今後どちらかが覇権を取るという話ではなく、フローティング型とタイル型が常に共存し続けるという意味です。よろしければしばしのお付き合いお願いします。<br>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/floating-layout-examples.webp" alt="" width="620" height="403" loading="lazy" decoding="async">
  <figcaption>フローティング型の参考例 — ウィンドウだけでなく、arcのデザインやYouTubeのミニプレイヤー等様々なところにフローティング型が見られる</figcaption>
</figure>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/tiled-layout-examples.webp" alt="" width="620" height="403" loading="lazy" decoding="async">
  <figcaption>タイル型の参考例 — ウィンドウだけでなく、所謂Bento UIもタイル型と言える</figcaption>
</figure>

<details>
  <summary>目次</summary>
  <ul>
    <li><a href="#41850ea6-103e-4bcf-bf43-74eeaf4bc60c">YouTubeのミニプレイヤー</a></li>
    <li><a href="#63e183cb-981d-4fe4-bbfb-d9e44d32023d">1. YouTubeのミニウィンドウはスマホのPC化</a></li>
    <li><a href="#af2b962e-01f1-4648-b7e4-c3ec89874594">2. そもそもフローティングウィンドウが登場したのっていつ？</a></li>
    <li><a href="#46dd3489-69b2-4f79-858b-2b986499cc6f">3. PCは全てがフローティングになったのか</a>
      <ul>
        <li><a href="#294a592b-ab77-4314-b25c-02f652149156">3.1. ウィンドウマネージャーに思いを寄せて—タイル型ウィンドウマネージャ (利便性)</a></li>
        <li><a href="#aa5d899f-cece-4bb1-a45d-f3b3591164df">3.2. 変わらぬタイル型の存在—キーボード</a></li>
      </ul>
    </li>
    <li><a href="#9c0fbb71-4213-45db-8896-d93eee2a8302">4. 規格化と自由の境界</a></li>
    <li><a href="#aefdecdb-c7f1-472a-bdf2-b6da0c9198fb">参考記事</a></li>
  </ul>
</details>

<h2 id="63e183cb-981d-4fe4-bbfb-d9e44d32023d">1. YouTubeのミニウィンドウはスマホのPC化</h2>

フローティング型とタイル型の話をするにあたって、まずはYouTubeがなぜこの変更をすることにしたのか考えてみましょう。YouTubeがこの変更をしたことで得られたメリットは以下のとおりです。

- ミニプレイヤーにおけるコンテンツの最大化

- 既存のPiPシステムとのUI的融合→サイズと位置の柔軟な変更の可能化

- 再生/一時停止、10秒間の巻き戻し/送りオプション

ここでYouTube側が明言してたのは下の2つです。しかしながら、再生/一時停止、10秒間の巻き戻し/送りオプションは既存のUIに於いてもタイトル部分を削ることで実装は可能でした。そのため、この変更を加えた大きな理由は「既存のPiPシステムとのUI的融合し、それによりサイズと位置の柔軟な変更の可能になる」ことだと言えます。ここで考えてほしいのですが、このPiPとはとある別の機能にとても似ています。それはこの文章の見出しからもわかるように、PCのウィンドウです。現在Windows OS, MacOS, Chrome OSなど広く一般に使われているOSはデフォルトでフローティング型ウィンドウマネージャーでウィンドウを管理しています。これは、PiPと同じようにサイズや位置を柔軟に変更可能なのはもはや当たり前のこととみなしてよいでしょう。そして、この論を支える重要な要素がYouTubeのミニプレイヤーにも組み込まれています。それが閉じるボタンです。今回のアップデートで抱いた違和感の最大の要因はここにあります。YouTubeはAndroid, iOSはもちろんのことWebサービスまで展開するクロスプラットフォームサービスでありどのOSでもそのデザインを比較的統一しています。しかしながら、今回発表されたこのミニプレイヤーは閉じるボタンのデザインがAndroidとiOSで左右の配置が異なっています。これが今回の主張の証左となり得ます。AndroidはLinux, iOSはMac OSに直接的な親子関係があります。今回は自由度の高いLinuxだと判断がつきにくいのでGoogleが開発しているLinuxの一つであるChrome OSに絞って考えてみましょう。このとき、Chrome OSの閉じるボタンが右にあるのに対して、MacOSの閉じるボタンは左にあることがわかります。このことから、開発側が意識しなかったとしてもミニウィンドウはそれぞれのPCのウィンドウを参考にして作られたと言えるでしょう。

<br>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/youtube-on-ios.webp" alt="" width="620" height="1102" loading="lazy" decoding="async">
  <figcaption>iOSのYouTubeのミニプレイヤー。左上にボタンが配置されている</figcaption>
</figure>

<br>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/macos-window.webp" alt="" width="620" height="403" loading="lazy" decoding="async">
  <figcaption>Mac OSのウィンドウ。左上にボタンが配置されている</figcaption>
</figure>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/chromeos-window.webp" alt="" width="620" height="473" loading="lazy" decoding="async">
  <figcaption>ChromeOSのウィンドウ。右上にボタンが配置されている <a href="https://chromeos.google/" rel="nofollow noopener" target="_blank">ChromeOS</a></figcaption>
</figure>

<h2 id="af2b962e-01f1-4648-b7e4-c3ec89874594">2. そもそもフローティングウィンドウが登場したのっていつ？</h2>

それではそもそもフローティングウィンドウがどのような経緯でPCに導入されたかについて振り返ってみましょう。PCのフローティングウィンドウはPCにGUIが導入されたときまで遡ります。当時のコンピューターはCUIと呼ばれる所謂テキストコマンドのみで操作をしていく形式でした。その中で、<a href="https://ja.wikipedia.org/wiki/%E5%8D%8A%E8%87%AA%E5%8B%95%E5%BC%8F%E9%98%B2%E7%A9%BA%E7%AE%A1%E5%88%B6%E7%B5%84%E7%B9%94" rel="nofollow noopener" target="_blank">米軍のSAGE</a>がGUIの駆け出しになったりと色々起こりましたが、注目するべきなのは商業的に成功を収めたWindows OSとMacOSでしょう。特に、Altoの先進性に感銘を受けたジョブズとAppleのエンジニアが作成したMachintoshが最も影響が大きいと言えます。ここから、ビル・ゲイツがこのアイデアを参考にするなどしてMacOS, WindowsOSと一般にフローティングウィンドウが普及していきました。

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/original-macintosh.webp" alt="" width="620" height="414" loading="lazy" decoding="async">
  <figcaption>初期のフローティングウィンドウ <a href="https://note.com/t_miura/n/n893d9170c43d" rel="nofollow noopener" target="_blank">Macintosh誕生にみるUIの起源｜tsuyoshi_m</a></figcaption>
</figure>

<h2 id="46dd3489-69b2-4f79-858b-2b986499cc6f">3. PCは全てがフローティングになったのか</h2>

<h3 id="294a592b-ab77-4314-b25c-02f652149156">3.1. ウィンドウマネージャーに思いを寄せて—タイル型ウィンドウマネージャ (利便性)</h3>

では、PCの大半がフローティングになった現在フローティングがタイル型を全て駆逐してしまったと言えるでしょうか？答えはNoです。もちろんタイル型のウィンドウマネージャーは存在します。むしろ、この二項対立はPCのウィンドウマネージャーのこの2つを見たときに思いついたものです。タイル型ウィンドウマネージャーとは、文字通りウィンドウをタイルで管理するします。タイル型ウィンドウマネージャーは操作の高速性と既に位置がある程度決まってる秩序性においてかなりの利点があります。フローティングウィンドウと異なり自由度を下げた設計を行っているタイル型ウィンドウマネージャーですが、そもそもウィンドウは基本的に横並びで配置したり、田の字で配置したりと規則的な配置を前提に構成されることが多いです。そのため、常に規則正しく配置されるタイル型ウィンドウマネージャーはその辺りの取り回しが良いです。（キーボードショートカットで全てのウィンドウ操作が完結できるのもメリットだったりします笑）。このようなタイル型の機能はギークに限った話ではなく、実はフローティングウィンドウマネージャーを導入したものにも見られています。Macにおいてはデフォルトで最大化ボタンをホバーするとタイル型のウィンドウ配置ができるショートカットが出てきます。WindowsにおいてもPower Toysを導入していれば起動することができます。また、この流れはタブレットなどの大画面タッチデバイスにも来ています。iPadOSやAndroidは画面分割がそれに該当しますね。また、ArcやZen Browserといった最新ブラウザ、VSCodeなどのエディタも同様に画面分割をサポートしています。<br>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/macos-tiling.webp" alt="" width="480" height="300" loading="lazy" decoding="async">
  <figcaption>MacOSにみるタイル型 <a href="https://pc.watch.impress.co.jp/docs/column/macinfo/1634818.html" rel="nofollow noopener" target="_blank">PC Watch</a></figcaption>
</figure>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/hyprland.webp" alt="" width="620" height="348" loading="lazy" decoding="async">
  <figcaption>タイル型をデフォルトにしているHyprland <a href="https://www.reddit.com/r/unixporn/comments/vufgsq/hyprland_the_amazing_wayland_compositor_running/" rel="nofollow noopener" target="_blank">The amazing Wayland compositor, running great on NVIDIA</a></figcaption>
</figure>

<h3 id="aa5d899f-cece-4bb1-a45d-f3b3591164df">3.2. 変わらぬタイル型の存在—キーボード</h3>

ここまで、画面内部におけるタイル型について論じていましたが、実はPCは画面外からタイル型を守っているとも言えます。あなたがスマートフォンを操作するとき、一番操作しやすい場所はどこでしょうか？これはAppleが少し前に行ったSafariの変更から読み解くことができます。SafariやChrome, FirefoxといったブラウザではPC時代から画面上部にタブバーを配置していました。しかし、Appleはその概念を覆し、iPhoneのSafariのタブバーを配置するようになりました。これは画面下部が一番操作しやすい場所としてAppleが認識していると捉えられます。コレはiOSやAndroidで見られるジェスチャーナビゲーションにも言えます。また、AppleはMacOSのトラックパッド操作とiOSのジェスチャーナビゲーションとを似た体験にしています。そして、iOSのキーボードはWebページなどのコンテンツの下、ジェスチャーナビゲーションの上に存在します。この配置はパソコンのトラックパッド→キーボード→ディスプレイと全く同じ配列です。これはAppleがiPhoneをMacに似せたとも捉えられますが、お互いを等価に見たとき面白いことがわかります。iPhoneのキーボードとトラックパッドがタイル型とすると、PCのキーボードとトラックパッドもタイル型と言えるのです。そういう意味では、PCの画面というのはパソコンの上部だけを言うのではなく、今も昔も常に画面下部にキーボードとトラックパッドがタイル型でついている大きな画面とみなすこともできます。フローティング型がウィンドウマネージャーの中で大きなシェアを獲得している一方で常にタイル型が存在していたというのは非常に興味深いです。

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/macbook-concept.webp" alt="" width="620" height="316" loading="lazy" decoding="async">
  <figcaption>将来出てくるかもしれない本当の意味でフルスクリーンのラップトップ。これにより、PCのキーボードもフローティング化するのかもしれない <a href="https://appleworld.today/2024/11/repeated-rumors-claims-apple-is-working-on-a-20-3-inch-mac-ipad-hybrid-with-a-foldable-display/" rel="nofollow noopener" target="_blank">Apple World Today</a></figcaption>
</figure>

逆に、現代ではAndroidのGboardや、iPad OSの純正キーボードに見られるようにフローティング型のキーボードも存在しています。<br>

<figure>
  <img src="/blog-assets/tiling-and-floating-ui/ipad-keyboard.webp" alt="" width="620" height="433" loading="lazy" decoding="async">
  <figcaption>iPadにみるフローティング型キーボード <a href="https://support.apple.com/ja-jp/111789" rel="nofollow noopener" target="_blank">Apple サポート (日本)</a></figcaption>
</figure>

<h2 id="9c0fbb71-4213-45db-8896-d93eee2a8302">4. 規格化と自由の境界</h2>

では、タイル型とフローティング型が共存してくれる理由は何でしょうか。僕はそれを規格化と自由の違いだと考えています。YouTubeがフローティングのミニプレイヤーに変更したとき、使いづらいという反発が一部で起こっていました。その反発の原因としては、位置やサイズが思いもよらず変わってしまうというのがほとんどです。これはGoogleがミニプレイヤーで述べたメリットと同一です。つまり、カスタマイズ性の自由が、メリットにもデメリットにもなってしまう。規格化を施すメリットは、どんな状態であっても、たとえ見ていなかったとしても、場所と操作が既に決まっているため最速で的確にアクセスできることにあります。そのため、操作の要となるパソコンのキーボードはタイル型を採用しており、フローティングウィンドウマネージャーも同じ理由だと言えます。一方で、フローティング型はカスタマイズ性が高いので、画面領域が制限されやすいモバイル端末、そしてエンタメ分野のPiPに採用されているのかもしれません。<br>
ただ、フローティング型はスピードにおいては常に劣ってしまいます。フローティング型は我々のイメージとしてはイラストレーターのレイヤーのように二次元の空間に新たに高さを加えることで限られた空間を有効に活用するシステムです。しかし、スクリーンはホログラムではないため今も昔も2次元から変わっていません。追加された高さの軸、z軸は一体どうやって追加されているのでしょうか？　このz座標はスクリーンが飛び出しているわけではなく、時間軸がその代わりを担っています。私達がYouTubeのミニプレイヤーの後ろのコンテンツを見たいとき、UI上は上に乗っかっているミニプレイヤーをどかして、下のコンテンツを見ますが、現実に置き換えるとそれはミニプレイヤーが乗っかっている状態から乗っかっていない状態の画面に時間軸を通して遷移しているに過ぎないのです。そして、私達は空間をスクリーンで見られるのに対して、時間は点でしか見ることができません。そのため、フローティング型で作業する際は常に時間を移動する必要性が出てきてしまいます。これがタイル型と比較したときのフローティング型の遅さ、操作の面倒につながってしまいます。

ここまで、PCにおけるタイル型とフローティング型について論じてきましたが、想定以上に長くなってしまったのでアドカレとは別に残りをモバイル編と将来編の2つに分けて論じていこうと思います。

<h2 id="aefdecdb-c7f1-472a-bdf2-b6da0c9198fb">参考記事</h2>

- <a href="https://note.com/ku_marin/n/n60ebdb19ebd0" rel="nofollow noopener" target="_blank">iOS とAndroid の違い クロスプラットフォームのアプリデザインで特に気をつけるべき点｜marin</a>

- <a href="https://note.com/t_miura/n/n893d9170c43d" rel="nofollow noopener" target="_blank">Macintosh誕生にみるUIの起源｜tsuyoshi_m</a>

<br>

---

[元記事](https://note.com/gapul/n/n4f76e880242d)
