# Run the sync script
./bin/sync-node-versions.sh

# Throw an error if uncommitted changes to .tool-versions, eas.json, or package.json
git diff --exit-code .tool-versions eas.json package.json > /dev/null
if [[ $? -ne 0 ]]; then
  echo "Uncommitted changes detected in .tool-versions, eas.json, or package.json"
  exit 1
fi
