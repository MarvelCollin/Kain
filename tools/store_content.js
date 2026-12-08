const { execFileSync } = require('child_process');
const store = 'kain-studio-ej9q0361.myshopify.com';
function gql(query, variables) {
  const fs = require('fs'), os = require('os'), path = require('path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kn-gql-'));
  const q = path.join(dir, 'q.graphql'), v = path.join(dir, 'v.json');
  fs.writeFileSync(q, query);
  fs.writeFileSync(v, JSON.stringify(variables || {}));
  const out = execFileSync('shopify', ['store', 'execute', '-s', store, '--no-input', '-j', '--allow-mutations', '--query-file', q, '--variable-file', v], { encoding: 'utf8', shell: true, timeout: 90000 });
  fs.rmSync(dir, { recursive: true, force: true });
  return JSON.parse(out.slice(out.search(/^\{/m)));
}
const cdn = (n) => `https://cdn.shopify.com/s/files/1/0606/6316/9096/files/kain-editorial-${n}.jpg`;
const images = {
  'gid://shopify/Collection/692643299400': ['shirt-rail', 'A rail of linen and cotton shirts'],
  'gid://shopify/Collection/692643364936': ['rolled-cuff', 'Rolled denim cuffs over leather boots'],
  'gid://shopify/Collection/692643627080': ['pattern-table', 'Paper patterns and shears on a cutting table'],
  'gid://shopify/Collection/692643659848': ['linen-closeup', 'Close view of unbleached linen with a frayed edge'],
  'gid://shopify/Collection/692643692616': ['denim-stack', 'A stack of folded indigo jeans'],
  'gid://shopify/Collection/692643725384': ['jersey-texture', 'Close view of grey cotton jersey'],
  'gid://shopify/Collection/693042511944': ['linen-folded-stack', 'Folded linen in earth colours'],
};
const step = process.argv[2];
if (step === 'collections') {
  for (const [id, [name, alt]] of Object.entries(images)) {
    const r = gql('mutation($input: CollectionInput!) { collectionUpdate(input: $input) { collection { handle image { url } } userErrors { field message } } }', { input: { id, image: { src: cdn(name), altText: alt } } });
    console.log(JSON.stringify(r.data.collectionUpdate));
  }
}
if (step === 'menu') {
  const col = (title, handle, id) => ({ title, type: 'COLLECTION', resourceId: id, url: `/collections/${handle}`, items: [] });
  const http = (title, url, items = []) => ({ title, type: 'HTTP', url, items });
  const items = [
    http('Shop', '/collections/all', [
      http('By piece', '/collections/all', [
        col('Tops', 'tops', 'gid://shopify/Collection/692643299400'),
        col('Bottoms', 'bottoms', 'gid://shopify/Collection/692643364936'),
        col('Outerwear', 'outerwear', 'gid://shopify/Collection/692643627080'),
      ]),
      http('By cloth', '/collections/all', [
        col('Linen', 'linen', 'gid://shopify/Collection/692643659848'),
        col('Denim', 'denim', 'gid://shopify/Collection/692643692616'),
        col('Jersey and knits', 'jersey-and-knits', 'gid://shopify/Collection/692643725384'),
      ]),
      http('Edits', '/collections/all', [
        col('New in', 'new-in', 'gid://shopify/Collection/693042511944'),
        http('Shop all', '/collections/all'),
      ]),
    ]),
    col('New in', 'new-in', 'gid://shopify/Collection/693042511944'),
    col('Linen', 'linen', 'gid://shopify/Collection/692643659848'),
    col('Denim', 'denim', 'gid://shopify/Collection/692643692616'),
    col('Basics', 'jersey-and-knits', 'gid://shopify/Collection/692643725384'),
    http('Our cloth', '/pages/about'),
  ];
  const r = gql('mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { handle items { title items { title items { title } } } } userErrors { field message } } }', { id: 'gid://shopify/Menu/302216904776', title: 'Main menu', handle: 'main-menu', items });
  console.log(JSON.stringify(r.data.menuUpdate));
}
