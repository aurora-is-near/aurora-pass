# Read node version from the .node-version file, which is the source of truth
node_version=$(cat .node-version)

# Update the .tool-versions file
sed -i '' "s/nodejs .*/nodejs $node_version/" .tool-versions

# Update the eas.json file
current_eas_version=$(cat eas.json)
sed -i '' "s/\"node\": \".*\"/\"node\": \"$node_version\"/" eas.json

# Update the package.json file
sed -i '' "s/\"node\": \".*\"/\"node\": \">=$node_version\"/" package.json
