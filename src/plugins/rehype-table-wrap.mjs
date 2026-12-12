// Wraps every <table> in a scrollable, keyboard-focusable region so wide
// tables never break the mobile layout.
const text = (n) => (n.type === 'text' ? n.value : (n.children || []).map(text).join(''));
const find = (n, tag) => {
  if (n.type === 'element' && n.tagName === tag) return n;
  for (const c of n.children || []) { const f = find(c, tag); if (f) return f; }
  return null;
};
export default function rehypeTableWrap() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'table') {
          const th = find(child, 'th');
          const label = th ? `Table: ${text(th).trim()}` : 'Table';
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrap'], role: 'region', tabIndex: 0, ariaLabel: label },
            children: [child],
          };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}
