(() => {
  'use strict';

  const svg = (tag, parent, attrs = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  };
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const stages = ['seed', 'sprout', 'tree'];
  const words = {
    zh: ['幼苗', '生长中', '常青树', '缩小', '放大', '复位', '暂无文章', '篇关联文章',
      '文章关系图。可拖动、缩放。方向键平移，加减键缩放，数字 0 复位。按 Tab 选择文章，回车打开。'],
    en: ['Seed', 'Growing', 'Evergreen', 'Zoom out', 'Zoom in', 'Reset', 'No posts yet', 'related posts',
      'Article map. Drag to move, use arrow keys to pan, plus and minus to zoom, 0 to reset. Tab through posts and press Enter to read.']
  };

  // Fixed, gently staggered positions keep the reading order stable between visits.
  // For larger collections, let the map grow vertically beyond the viewport.
  function slots(n, width, height, narrow) {
    const patterns = {
      1: [[.5,.5]],
      2: [[.15,.61],[.85,.39]],
      3: [[.5,.12],[.06,.79],[.94,.86]],
      4: [[.26,.08],[.78,.23],[.04,.71],[.67,.88]],
      5: [[.46,.45],[.17,.06],[.88,.16],[.04,.78],[.73,.95]],
      6: [[.42,.55],[.16,.05],[.69,.12],[.96,.71],[.04,.82],[.62,.98]],
      7: [[.5,.5],[.21,.09],[.72,.025],[.015,.49],[.98,.42],[.28,.97],[.8,.87]],
      8: [[.448,.50],[.207,.08],[.67,.025],[.018,.52],[.98,.39],[.13,.925],[.515,.98],[.863,.82]]
    };
    if (patterns[n] && (!narrow || n <= 4)) {
      return patterns[n].map(([x,y]) => ({ x: x * width, y: y * height }));
    }
    const cols = narrow ? 2 : Math.min(Math.ceil(Math.sqrt(n * 1.45)), Math.floor(width / 172) + 1);
    const rows = Math.ceil(n / cols);
    const dx = width / (cols - .62);
    const dy = Math.max(76, height / (rows - .76));
    return Array.from({ length:n }, (_, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const count = Math.min(cols, n - row * cols);
      const x = (col + (cols - count) / 2 + (row % 2 ? .04 : .34)) * dx;
      return { x, y: (row + ((row + col) % 2 ? .19 : .01)) * dy };
    });
  }

  // Place related posts close together without relying on animated physics.
  function arrange(points, edges) {
    if (points.length > 24 || !edges.length) return;
    const score = () => {
      let total = 0;
      for (const { a, b } of edges) {
        const p = points[a], q = points[b];
        const x = p.x - q.x, y = p.y - q.y;
        const length = x*x + y*y;
        total += Math.sqrt(length);
        for (const r of points) {
          if (r === p || r === q) continue;
          const t = ((r.x - q.x)*x + (r.y - q.y)*y) / length;
          if (t <= 0 || t >= 1) continue;
          const d = Math.hypot(q.x + x*t - r.x, q.y + y*t - r.y);
          if (d < 42) total += (42 - d) * 12;
        }
      }
      return total;
    };
    let best = score();
    for (let pass = 0; pass < 4; pass++) {
      const start = best;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          [points[i],points[j]] = [points[j],points[i]];
          const next = score();
          if (next < best - .1) best = next;
          else [points[i],points[j]] = [points[j],points[i]];
        }
      }
      if (best === start) break;
    }
  }

  function splitLabel(title, font, width) {
    const units = s => /[\u0020-\u007e]/.test(s) ? .6 : 1;
    const letters = Array.from(title);
    const limit = Math.max(4, Math.floor(width / font));
    const len = letters.reduce((sum,c) => sum + units(c), 0);
    if (len <= limit) return [title];
    const rows = ['', ''];
    let row = 0, amount = 0;
    for (const letter of letters) {
      if (row === 0 && amount >= Math.min(limit, len / 2) && !'、，：。!?）》'.includes(letter)) {
        row++;
        amount = 0;
      }
      if (row && amount + units(letter) > limit) {
        rows[row] = rows[row].slice(0, -1) + '…';
        break;
      }
      rows[row] += letter;
      amount += units(letter);
    }
    return rows;
  }

  window.mountGarden = (el, posts, options = {}) => {
    const labels = words[options.lang] || words.zh;
    const compact = options.compact;
    const root = document.createElement('div');
    root.className = compact ? 'ag-map ag-compact' : 'ag-map';
    el.replaceChildren(root);
    if (!posts.length) {
      root.innerHTML = '<div class="ag-empty"></div>';
      root.firstChild.textContent = labels[6];
      return () => root.remove();
    }
    const field = svg('svg', root, { class:'ag-field', role:'group', tabindex:0, 'aria-label':labels[8] });
    const sky = svg('g', field, {class:'ag-sky','aria-hidden':true});
    const view = svg('g', field);
    const lines = svg('g', view, {'aria-hidden':true});
    const nodes = posts.map((post, i) => {
      const stage = stages.includes(post.stage) ? post.stage : 'seed';
      const link = svg('a', view, {
        href:post.canonical || post.original || '#/post/' + encodeURIComponent(post.slug),
        'data-i':i, 'data-growth':stage, class:'ag-node', tabindex:0, draggable:'false'
      });
      const title = svg('title', link);
      const hitbox = svg('rect', link, {fill:'transparent', y:-20});
      const text = svg('text', link, {class:'ag-label', 'text-anchor':'middle'});
      const mark = svg('g', link);
      for (const cls of ['halo','orbit','point','ring']) svg('circle', mark, {class:'ag-' + cls});
      return {post, stage, link, title, hitbox, text, mark, adjacent:new Set()};
    });
    const bySlug = new Map(posts.map((post, i) => [post.slug, i]));
    const edges = [];
    nodes.forEach((node,a) => {
      for (const slug of node.post.links || []) {
        const b = bySlug.get(slug);
        if (b === undefined || a === b || node.adjacent.has(b)) continue;
        node.adjacent.add(b);
        nodes[b].adjacent.add(a);
        edges.push({a, b, line:svg('path', lines, {class:'ag-edge'})});
      }
    });
    let active = null;
    function highlight(node) {
      if (node === active) return;
      active = node;
      nodes.forEach((n,i) => {
        const neighbor = !!node && node.adjacent.has(i);
        n.link.classList.toggle('ag-current', node === n);
        n.link.classList.toggle('ag-neighbor', neighbor);
        n.link.classList.toggle('ag-dim', !!node && node !== n && !neighbor);
      });
      for (const {a,b,line} of edges) {
        const lit = nodes[a] === node || nodes[b] === node;
        line.classList.toggle('ag-lit', lit);
        line.classList.toggle('ag-dim', !!node && !lit);
        if (lit) line.dataset.growth = node.stage;
      }
    }
    nodes.forEach(node => {
      const info = [node.post.title, labels[stages.indexOf(node.stage)], node.adjacent.size + ' ' + labels[7]].join(' · ');
      node.title.textContent = info;
      node.link.setAttribute('aria-label', info);
      node.link.addEventListener('pointerenter', () => { if (!gesture) highlight(node); });
      node.link.addEventListener('pointerleave', () => { if (!gesture) highlight(null); });
      node.link.addEventListener('focus', () => {
        highlight(node);
        if (node.link.matches(':focus-visible')) {
          panX += clamp(node.x * scale + panX, pad, w - pad) - (node.x * scale + panX);
          panY += clamp(node.y * scale + panY, 24, h - 55) - (node.y * scale + panY);
          render();
        }
      });
      node.link.addEventListener('blur', () => highlight(null));
    });

    const foot = document.createElement('div');
    foot.className = 'ag-foot';
    foot.innerHTML = '<div class="ag-key"></div><div class="ag-tools"></div>';
    root.append(foot);
    stages.forEach((stage,i) => {
      const item = document.createElement('span');
      item.textContent = labels[i];
      item.dataset.growth = stage;
      foot.firstChild.append(item);
    });
    const buttons = ['M5 12H19', 'M5 12H19M12 5V19', 'M3 10a9 9 0 1 1 2 8M3 4v6h6'].map((path,i) => {
      const button = document.createElement('button');
      button.title = labels[i+3];
      button.type = 'button';
      button.setAttribute('aria-label', labels[i+3]);
      const icon = svg('svg',button,{width:18,height:18,viewBox:'0 0 24 24','aria-hidden':true});
      svg('path',icon,{d:path,fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'});
      button.onclick = () => i === 2 ? reset() : zoom(scale * (i === 1 ? 1.25 : .8));
      foot.lastChild.append(button);
      return button;
    });
    let w = 0, h = 0, pad = 0, maxY = 0, scale = 1, panX = 0, panY = 0;
    let gesture = null, dragged = false;
    function render() {
      panX = clamp(panX, -w * scale + w * .29, w * .71);
      panY = clamp(panY, -maxY * scale + h * .29, h * .71);
      view.setAttribute('transform','translate(' + panX + ' ' + panY + ') scale(' + scale + ')');
      root.classList.toggle('ag-zoomed', scale > 1.01);
      buttons[0].disabled = scale <= .55;
      buttons[1].disabled = scale >= 2.8;
    }
    function zoom(next, x = w/2, y = h/2) {
      next = clamp(next, .55, 2.8);
      panX = x - (x - panX) * next / scale;
      panY = y - (y - panY) * next / scale;
      scale = next;
      render();
    }
    function draw(dirty) {
      for (const n of nodes) if (!dirty || n === dirty) n.link.setAttribute('transform','translate(' + n.x + ' ' + n.y + ')');
      for (const {a,b,line} of edges) {
        const p = nodes[a], q = nodes[b];
        if (dirty && dirty !== p && dirty !== q) continue;
        const dx = q.x - p.x, dy = q.y - p.y;
        const k = Math.min(.07, 17 / (Math.hypot(dx,dy) || 1)) * ((a+b)%2 ? 1 : -1);
        line.setAttribute('d', 'M' + p.x + ' ' + p.y + ' Q' + ((p.x+q.x)/2-dy*k) + ' ' + ((p.y+q.y)/2+dx*k) + ' ' + q.x + ' ' + q.y);
      }
    }
    function reset() {
      for (const n of nodes) { n.x = n.x0; n.y = n.y0; }
      scale = 1;
      panX = panY = 0;
      highlight(null);
      render();
      draw();
    }
    function resize() {
      w = field.clientWidth;
      h = field.clientHeight;
      if (!w || !h) return;
      const narrow = w < 580;
      const font = narrow ? 13 : w < 800 || compact ? 15 : 16;
      pad = Math.min(narrow ? w*.21 : w*.141, font*7.6);
      const points = slots(nodes.length, w - 2*pad, h - 83, narrow);
      arrange(points, edges);
      maxY = h;
      nodes.forEach((n,i) => {
        n.x0 = points[i].x + pad;
        n.y0 = points[i].y + 31;
        maxY = Math.max(maxY, n.y0+52);
        const size = (narrow ? 4.8 : 6) + Math.min(n.adjacent.size,5) * (narrow ? .7 : 1.05);
        const radii = [size+7, size+3, size, size+10];
        Array.from(n.mark.children).forEach((circle,k) => circle.setAttribute('r',radii[k]));
        n.text.replaceChildren();
        n.text.setAttribute('font-size',font);
        const rows = splitLabel(n.post.title,font,pad*2 - 9);
        rows.forEach((row,j) => {
          svg('tspan',n.text,{x:0, y:size+font+6+j*(font+3)}).textContent = row;
        });
        const area = Math.min(pad*2-3,Math.max(44,n.text.getBBox().width + 10));
        n.hitbox.setAttribute('x',-area/2);
        n.hitbox.setAttribute('width',area);
        n.hitbox.setAttribute('height',size+35+rows.length*(font+3));
      });
      sky.replaceChildren();
      for (const r of [.34,.62]) {
        svg('ellipse',sky,{class:'ag-arc',cx:w*.48,cy:h*.49,rx:w*r,ry:h*r*.96,transform:'rotate(-8 ' + w*.48 + ' ' + h*.49 + ')'});
      }
      for (let i=1; i<=w*h/4700; i++) {
        const x = w * ((i*.75487766)%1), y = h * ((i*.56984029)%1);
        if (i%9) svg('circle',sky,{class:'ag-dust',cx:x,cy:y,r:.7+i%3*.29});
        else svg('path',sky,{class:'ag-star',d:'M-4 0Q0 0 0 -6Q0 0 4 0Q0 0 0 6Q0 0 -4 0Z',transform:'translate('+x+' '+y+')'});
      }
      reset();
    }

    // Preserve native link clicks and keyboard activation. Capture only after a drag.
    const pointers = new Map();
    const local = e => {
      const box = field.getBoundingClientRect();
      return {x:e.clientX-box.left, y:e.clientY-box.top};
    };
    function pinch() {
      const [a,b] = pointers.values();
      return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
    }
    field.addEventListener('dragstart',e => e.preventDefault());
    field.addEventListener('pointerdown',e => {
      if (e.button !== 0 || pointers.size >= 2) return;
      const pos = local(e);
      pointers.set(e.pointerId,pos);
      if (pointers.size === 2) {
        dragged = true;
        gesture = {pinch:pinch()};
        for (const id of pointers.keys()) field.setPointerCapture(id);
        highlight(null);
      } else {
        dragged = false;
        const link = e.target.closest('.ag-node');
        gesture = {pos,node:link ? nodes[link.dataset.i] : null};
        if (!link) field.setPointerCapture(e.pointerId);
      }
    });
    field.addEventListener('pointermove',e => {
      if (!pointers.has(e.pointerId)) return;
      const pos = local(e);
      pointers.set(e.pointerId,pos);
      if (gesture.pinch) {
        const next = pinch();
        const prev = gesture.pinch;
        panX += next.x - prev.x;
        panY += next.y - prev.y;
        zoom(scale * next.distance/prev.distance,next.x,next.y);
        gesture.pinch = next;
        return;
      }
      const dx = pos.x - gesture.pos.x, dy = pos.y - gesture.pos.y;
      if (!dragged && Math.hypot(dx,dy) < 5) return;
      dragged = true;
      if (!field.hasPointerCapture(e.pointerId)) field.setPointerCapture(e.pointerId);
      field.classList.add('ag-drag');
      const node = gesture.node;
      if (node) {
        highlight(node);
        node.x = clamp(node.x + dx/scale, 15, w-15);
        node.y = clamp(node.y + dy/scale, 15, maxY-25);
        draw(node);
      } else {
        panX += dx;
        panY += dy;
        render();
      }
      gesture.pos = pos;
    });
    function release(e) {
      if (!pointers.delete(e.pointerId)) return;
      gesture = pointers.size ? {pos:pointers.values().next().value} : null;
      field.classList.remove('ag-drag');
      if (dragged || e.pointerType === 'touch') highlight(null);
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) field.addEventListener(type,release);
    field.addEventListener('pointerleave',e => { if (!field.hasPointerCapture(e.pointerId)) release(e); });
    field.addEventListener('click',e => {
      if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); }
    },true);
    field.addEventListener('wheel',e => {
      if (compact && !e.ctrlKey && !field.contains(document.activeElement)) return;
      e.preventDefault();
      const {x,y} = local(e);
      const delta = clamp(e.deltaY * (e.deltaMode ? 16 : 1),-160,160);
      zoom(scale * Math.exp(-delta*.002),x,y);
    },{passive:false});
    field.addEventListener('keydown',e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      switch (e.key) {
        case 'ArrowLeft': panX += 36; break;
        case 'ArrowRight': panX -= 36; break;
        case 'ArrowUp': panY += 36; break;
        case 'ArrowDown': panY -= 36; break;
        case '+': case '=': zoom(scale * 1.25); break;
        case '-': zoom(scale / 1.25); break;
        case 'Home': case '0': reset(); break;
        default: return;
      }
      e.preventDefault();
      render();
    });
    const observer = new ResizeObserver(resize);
    observer.observe(field);
    resize();
    return () => { observer.disconnect(); root.remove(); };
  };
})();
