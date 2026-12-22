# Releasing
Push to `claude/**` or `ccr-*` runs CI; `main` also publishes release `build-N` (myman.apk + .sha256). The committed `android/app/myman.keystore` is a shared key so updates install in place; override with the KEYSTORE_* secrets for a private key (it cannot be swapped later without a reinstall).
