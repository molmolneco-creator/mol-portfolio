mol ポートフォリオ（無料運用セット）

【入っているもの】
- index.html / style.css / script.js：サイト本体
- data/works.json：お仕事作品データ
- data/personal.json：自主制作データ
- assets/uploads/：画像アップロード先
- .pages.yml：Pages CMS用の管理画面設定
- .github/workflows/pages.yml：GitHub Pages自動公開設定

【作品の追加】
GitHubにこのフォルダ一式をアップロードした後、
https://app.pagescms.org/ にGitHubでログインしてリポジトリを開きます。
WORKS（お仕事）または自主制作から作品を追加し、画像をアップロードして保存します。
保存はGitHubにコミットされ、GitHub Pagesのワークフローがサイトを更新します。

【画像容量の目安】
画像は長辺1600px程度、WebP/JPEGで1枚200〜500KB程度を目安にすると軽く保てます。
GitHub Pagesの公開サイトは最大1GB、月間帯域幅のソフト上限は100GBです。
大きな動画ファイルは直接置かず、YouTube等のURLを登録して埋め込む運用をおすすめします。

【最初の公開手順】
1. GitHub無料アカウントを作成
2. 新しいPublicリポジトリを作成（例：mol-portfolio）
3. このフォルダの中身をすべてリポジトリ直下にアップロードしてmainへコミット
4. GitHubの Settings > Pages で Source を GitHub Actions に設定
5. ActionsタブでDeploy portfolio to GitHub Pagesが成功するのを待つ
6. Pages CMSにGitHubでログインし、対象リポジトリへのアクセスを許可
7. Pages CMSで .pages.yml を認識したら、作品を管理できます

注意：GitHub PagesとPages CMSは無料プランで始められますが、画像はGitリポジトリに保存されます。
GitHub Pagesの公開サイトは1GBまで。大きな画像・動画を大量に置く用途には向きません。
このパッケージは初期設定用のひな形です。SNS・メール・作品画像・仮作品情報は公開前に差し替えてください。
