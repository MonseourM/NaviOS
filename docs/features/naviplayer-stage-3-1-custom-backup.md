# NaviPlayer Stage 3.1: Restore-ready custom backup

The selective **Create Custom Export** workflow is now **Create Custom Backup**. It retains category selection but writes `NaviPlayer Custom Backup YYYY-MM-DD HH-mm.npbackup.zip`, format `naviplayer-custom-backup`, schema version 1.

Every included payload receives a SHA-256 checksum. The archive is validated in memory before download using the same validator as the full backup. The manifest records only selected categories, their counts, warnings, active records modified (`0`), and media binaries included (`false`). Categories not selected are omitted so Stage 4 can leave them untouched.

Older `naviplayer-custom-export` schema 1 archives remain documented for Stage 4 compatibility handling, but they do not contain checksums and must not be presented as checksum-verified.
