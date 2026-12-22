# RATOC REX-WIFISD2 OpenWrt カスタムビルド

OpenWrt 25.12 系へ REX-WIFISD2（MT7620A + MT7610E、RAM 64MiB、フラッシュ 16MiB）を移植したカスタムビルド。

## 用途

- LuCI Channel Analysis による Wi-Fi チャネルスキャン（日本語 LuCI、HTTP のみ）
- 平常時は Wi-Fi クライアント。片帯域を接続、反対帯域をスキャンに使う
- AP は既定無効、試験時のみ有効化
- SD / USB ストレージは FTP（vsftpd）で公開。スキャン記録と更新イメージ置き場
- 有線 LAN・Wi-Fi クライアント・USB テザリングは全て DHCP クライアント

## フラッシュ配置

純正の kernel 領域（1.5MiB）では現行カーネルが収まらぬため、HooToo HT-TM05 / RAVPower RP-WD03 と同じ loader-okli + mtd-concat 方式を使う。

- `loader`（0x50000、64KiB）: loader-okli
- firmware 連結領域: rootfs 領域（0x200000、14MiB）+ kernel 残部（0x60000、0x170000）+ user 領域（0x1e0000、0x20000）
- `params`（0x1d0000）は純正復旧用に保持する
- `user_backup` / `user` は firmware 領域へ転用するため上書きされる

## インストール

**焼く前に純正ファームの全 MTD バックアップを取ること。**

純正ファームの SD / USB ストレージへ `kernel.bin` と `rootfs.bin` と次の `EnterRouterMode.sh` を置くと、自動実行されて書き込まれる。

```sh
#!/bin/sh
dir=`dirname $0`
mtd_write write ${dir}/kernel.bin Kernel_RootFS
mtd_write -r write ${dir}/rootfs.bin Rootfs
```

RESET を押しながら電源を入れると TFTP リカバリ（serverip=10.10.10.254）も使える。

## 初期状態

- ホスト名 `rex`、mDNS で `rex.local`
- 有線 LAN は DHCP クライアント。固定 IP は持たない
- root パスワード未設定。初回ログイン後に設定すること
- zram-swap 32MiB / lz4
