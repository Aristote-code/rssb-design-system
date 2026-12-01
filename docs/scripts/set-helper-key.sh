#!/bin/zsh
# Saves the AI key the docs helper uses into docs/.env.local on THIS computer only.
# The key is typed at a hidden prompt: it is never shown, never put on a command line and never
# committed (.env.* is ignored by git). The server function reads it from the environment; the
# browser never receives it (the name must not start with NEXT_PUBLIC_).
# Run:  zsh docs/scripts/set-helper-key.sh
set -e
cd "$(dirname "$0")/.."
FILE=.env.local

echo "Which service is the key for?"
echo "  1) Groq   (groq.com, keys start with gsk_)"
echo "  2) Grok   (x.ai, keys start with xai-)"
printf "Type 1 or 2 and press Enter: "
read -r choice
case "$choice" in
  1) NAME=GROQ_API_KEY ;;
  2) NAME=XAI_API_KEY ;;
  *) echo "Nothing saved: type 1 or 2."; exit 1 ;;
esac

printf "Paste the key and press Enter (nothing will show as you paste): "
read -rs KEY
echo
KEY="${KEY//[[:space:]]/}"
if [ -z "$KEY" ]; then echo "Nothing saved: the key was empty."; exit 1; fi

touch "$FILE"
chmod 600 "$FILE"
TMP="$(mktemp)"
grep -v "^${NAME}=" "$FILE" > "$TMP" || true
printf '%s=%s\n' "$NAME" "$KEY" >> "$TMP"
cat "$TMP" > "$FILE"
rm -f "$TMP"
unset KEY

echo "Saved as $NAME in docs/.env.local (this computer only, not in git)."
echo "For the live site, add the same name and key in the Netlify or Vercel settings yourself."
