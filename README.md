# 永兴校园 · 同一世界

永兴一中老本部、树德中学和一间可进出的教室。7 位同学、两队 22 名原创球员和 12 名校园路人共用一个场景。

**[下载离线试玩包](https://github.com/bitlizhaoheng-spec/yongxing-campus/releases/download/v0.1.0/yongxing-play.zip)**　·　[下载合并模型](https://github.com/bitlizhaoheng-spec/yongxing-campus/releases/download/v0.1.0/yongxing-model.zip)　·　[操作说明](PLAY.txt)

下载试玩包后解压，用电脑上的 Chrome 或 Edge 打开 HTML。点「走去教室」观看完整路线，或点「人物漫游」自己走。模型包解压后可将 GLB 导入 Blender，静态姿势不带网页运行逻辑。

![双校园全景](preview/campus.png)

| 同学和操场 | 二层教室 |
| --- | --- |
| ![校服人物](preview/friends.png) | ![教学楼内景](preview/classroom.png) |

建筑尺度和二层教室位置按照片估计。项目包含姓名和历史照片，仅在授权团队中使用。请勿公开发布原始版本。

## 一起开发

从 [main 分支](https://github.com/bitlizhaoheng-spec/yongxing-campus/tree/main) 克隆项目。只想体验或在 Blender 里查看模型时，直接下载页首对应的 ZIP 即可。当前版本支持多人协作开发，游戏在本机单人运行。

安装 Python 3.11 后在项目根目录运行以下命令。打包只用 Python 标准库。

    python build.py

双击 dist/index.html 试玩。每次改完代码或贴图，重新运行上面的命令并刷新浏览器。请将改动保存在源文件里，重新打包会覆盖 dist 中的生成文件。

### 一中老校区近景

总览下方的「教学楼」从操场看勤学楼、勤思楼和拱门。「内院」进入院内近景，点「走去二楼外廊」可以跟随人物上楼。「全部地点与工具」里保留了「内院俯瞰」。点「操场校道」后，可用「实景对照」查看 2018 年照片，右上角的时间按钮可以切换午后、清晨、正午和阴天。

「教室」从后排看黑板和讲桌，板书是课堂示意。「宿舍楼」可切换到「看晾晒廊」。南园以南粉墙楼的用途、晾晒布置和宿舍楼前校道均按影像推估，未还原寝室内部。打开路人显示后，点「跑操」「篮球场」「宿舍楼」，可看到结队慢跑、运球练习和同学沿宿舍楼前校道行走。活动路线仅用于营造课间氛围。

校道与三层楼的外观以 2018 年照片为主。两座山墙的字样和竖窗、拱门蓝窗及内院植床参考了其他年份的照片和航拍。门廊通行宽度、二楼教室位置、外廊管线与日照按模型估计。参考图中带有其他年份的临时横幅未加入场景。

在总览下方选择「老校门」「藤廊」「南园假山」「体艺馆」或「看台下」，点「实景对照」查看参考照片。南园、藤廊和看台下还可点「走到这里」让当前人物自动前往。南园布局、浅色看台和老校门以 2018 年照片为主，藤廊、梁柱、植物和石岸细节参考了近年照片，尺寸及部分位置为估计值。

本地对照图为可选项。构建脚本会读取项目根目录 `references.local/` 中的 `v21.jpg` 和 `v22.jpg`（南园）、`v33.jpg`（藤廊）、`v6.jpg`（体艺馆）。请仅放入已去除定位信息、适合展示的预览图。这些文件被 Git 忽略，但会嵌入本机生成的 HTML，分享前请在无本地照片的副本中重新构建。没有这些文件也可运行完整游戏。

| 想改的内容 | 从这里开始 |
| --- | --- |
| 老一中、树德、操场和校门 | [src/campus](src/campus) |
| 教室、外廊和楼梯 | [src/interior](src/interior) |
| 同学、球员和路人 | [src/actors](src/actors) |
| 足球、控球与训练 | [src/football](src/football) |
| 碰撞、路径和相机 | [src/navigation](src/navigation) |
| 渲染、贴图与界面 | [src/render](src/render) 和 [src/ui](src/ui) |
| 实景对照和静态展览 | [src/exhibit](src/exhibit) 和 [assets](assets) |

[拼接清单](src/order.txt) 决定源码片段的顺序。部分片段共享变量和函数作用域，打包时原样相连。新增文件后记得在清单中写入相对 src 的路径。用 @@asset:文件名.jpg@@ 引用 assets 中的资源，文件名使用英文字母、数字、点、短横线或下划线，支持 jpg 和 png。

### 分工示例

1. 开工前在 Issues 里认领一个区域，写清负责的楼或功能。每个人从最新 main 建自己的分支，例如 model/gate 和 gameplay/ball。
2. 在各自分支修改小范围源文件并重新打包。Blender 中的整校 GLB 用作比例和位置参照。单独编辑的物件请记录尺寸、坐标和朝向，当前网页不会自动读取另存的 GLB。
3. 推送分支并发起 Pull Request，附上前后截图和复现视角，邀请队友检查后合并。请勿提交整个导出包、个人配置或未经许可的照片。

### 可选的回归测试和模型导出

在已安装 Chrome 的电脑上，先完成打包，再运行下列命令。推荐在 Python 3.11 虚拟环境内安装测试依赖。

    python -m pip install -r requirements-dev.txt
    python tools/verify_all.py probe
    python tools/world_export.py

第一项检查会逐个测试 29 名角色进出教学楼，并记录路人移动情况。第二项把当前场景导出为 dist/校园与人物_同一世界.glb，检查报告保存在 dist/qa 下。

Three.js 的许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
