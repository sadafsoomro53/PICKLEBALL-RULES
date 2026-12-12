// Supports custom heading anchors written as: ## Heading text {#custom-id}
export default function remarkHeadingId() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === 'heading' && node.children?.length) {
        const last = node.children[node.children.length - 1];
        if (last.type === 'text') {
          const m = last.value.match(/\s*\{#([A-Za-z0-9_-]+)\}\s*$/);
          if (m) {
            last.value = last.value.slice(0, m.index);
            node.data = node.data || {};
            node.data.hProperties = { ...(node.data.hProperties || {}), id: m[1] };
          }
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
