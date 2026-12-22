# Changelog

## 0.3.0
Android bridge: state is stored encrypted (Android Keystore, AES-256-GCM) instead of localStorage; "From contacts" picker (permission asked only when tapped, with an explanation) with contact photos; tapping a person's action (call / SMS / e-mail / WhatsApp chat) opens the dialer/app through a strict link allow-list. Avatars V2 design prompt added (not yet integrated).

## 0.2.0
People and groups: add, edit and remove people, group tabs (family / friends / work by default), per-person default action, drag and drop (also onto a tab) plus keyboard reordering, burger menu per person (default action, move to group, edit, remove), group manager (add, rename, recolour, reorder, delete without losing people). 20 avatars + 6 fallbacks from the ChatGPT kit. Data kept on the device and sanitised on every read.

## 0.1.0
Skeleton: web shell (he/en), service worker, CI, Android WebView shell. No features yet.
