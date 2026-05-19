/**
 * NetTopo - Interactive Network Topology Editor
 * Built with vis-network (open source)
 */

(function () {
  'use strict';

  // ========== SVG Icon Generator ==========
  function createSvgIcon(pathData, color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
      <circle cx="32" cy="32" r="30" fill="${color}20" stroke="${color}" stroke-width="2"/>
      <g transform="translate(16,16) scale(0.5)" fill="${color}">${pathData}</g>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // SVG paths for device icons (simplified shapes)
  const SVG_PATHS = {
    router:       '<rect x="8" y="16" width="48" height="32" rx="4" fill="currentColor"/><circle cx="20" cy="32" r="4" fill="white"/><circle cx="32" cy="32" r="4" fill="white"/><circle cx="44" cy="32" r="4" fill="white"/><path d="M32 8 L24 16 L40 16Z" fill="currentColor"/><path d="M32 56 L24 48 L40 48Z" fill="currentColor"/>',
    switch:       '<rect x="4" y="18" width="56" height="28" rx="4" fill="currentColor"/><rect x="12" y="24" width="6" height="6" rx="1" fill="white"/><rect x="22" y="24" width="6" height="6" rx="1" fill="white"/><rect x="32" y="24" width="6" height="6" rx="1" fill="white"/><rect x="42" y="24" width="6" height="6" rx="1" fill="white"/><rect x="12" y="34" width="6" height="6" rx="1" fill="white"/><rect x="22" y="34" width="6" height="6" rx="1" fill="white"/><rect x="32" y="34" width="6" height="6" rx="1" fill="white"/><rect x="42" y="34" width="6" height="6" rx="1" fill="white"/>',
    firewall:     '<rect x="8" y="4" width="48" height="56" rx="4" fill="currentColor"/><rect x="16" y="12" width="32" height="6" rx="1" fill="white" opacity="0.9"/><rect x="16" y="22" width="32" height="6" rx="1" fill="white" opacity="0.7"/><rect x="16" y="32" width="32" height="6" rx="1" fill="white" opacity="0.5"/><rect x="16" y="42" width="32" height="6" rx="1" fill="white" opacity="0.3"/>',
    loadbalancer: '<polygon points="32,4 60,32 32,60 4,32" fill="currentColor"/><path d="M22 26 L32 20 L42 26 M22 32 L32 26 L42 32 M22 38 L32 32 L42 38" stroke="white" stroke-width="2.5" fill="none"/>',
    server:       '<rect x="12" y="4" width="40" height="16" rx="3" fill="currentColor"/><rect x="12" y="24" width="40" height="16" rx="3" fill="currentColor"/><rect x="12" y="44" width="40" height="16" rx="3" fill="currentColor"/><circle cx="42" cy="12" r="3" fill="white"/><circle cx="42" cy="32" r="3" fill="white"/><circle cx="42" cy="52" r="3" fill="white"/>',
    pc:           '<rect x="12" y="4" width="40" height="32" rx="3" fill="currentColor"/><rect x="16" y="8" width="32" height="24" rx="1" fill="white" opacity="0.3"/><rect x="24" y="40" width="16" height="6" fill="currentColor"/><rect x="16" y="46" width="32" height="6" rx="2" fill="currentColor"/>',
    laptop:       '<path d="M12 12 L52 12 L52 40 L12 40Z" fill="currentColor"/><rect x="16" y="16" width="32" height="20" rx="1" fill="white" opacity="0.3"/><path d="M4 44 L12 40 L52 40 L60 44 L60 48 L4 48Z" fill="currentColor"/>',
    phone:        '<rect x="18" y="2" width="28" height="60" rx="6" fill="currentColor"/><rect x="22" y="8" width="20" height="38" rx="2" fill="white" opacity="0.3"/><circle cx="32" cy="52" r="4" fill="white" opacity="0.5"/>',
    printer:      '<rect x="16" y="4" width="32" height="16" rx="2" fill="currentColor" opacity="0.7"/><rect x="8" y="20" width="48" height="24" rx="4" fill="currentColor"/><rect x="16" y="44" width="32" height="12" rx="2" fill="currentColor" opacity="0.7"/><rect x="20" y="48" width="24" height="4" fill="white" opacity="0.3"/>',
    cloud:        '<ellipse cx="32" cy="34" rx="24" ry="16" fill="currentColor"/><ellipse cx="20" cy="28" rx="14" ry="12" fill="currentColor"/><ellipse cx="44" cy="28" rx="14" ry="12" fill="currentColor"/><ellipse cx="32" cy="22" rx="16" ry="12" fill="currentColor"/>',
    wireless:     '<circle cx="32" cy="48" r="6" fill="currentColor"/><path d="M20 36 A16 16 0 0 1 44 36" stroke="currentColor" stroke-width="4" fill="none"/><path d="M12 26 A24 24 0 0 1 52 26" stroke="currentColor" stroke-width="4" fill="none"/><path d="M4 16 A32 32 0 0 1 60 16" stroke="currentColor" stroke-width="4" fill="none"/>',
  };

  function makeNodeImage(type, color) {
    const pathTemplate = SVG_PATHS[type] || SVG_PATHS.pc;
    const path = pathTemplate.replace(/currentColor/g, color);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${path}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // ========== Device Type Config ==========
  const DEVICE_TYPES = {
    router:       { label: '路由器',   color: '#3b82f6' },
    switch:       { label: '交换机',   color: '#8b5cf6' },
    firewall:     { label: '防火墙',   color: '#ef4444' },
    loadbalancer: { label: '负载均衡', color: '#f59e0b' },
    server:       { label: '服务器',   color: '#22c55e' },
    pc:           { label: 'PC',       color: '#06b6d4' },
    laptop:       { label: '笔记本',   color: '#0891b2' },
    phone:        { label: '手机',     color: '#a855f7' },
    printer:      { label: '打印机',   color: '#78716c' },
    cloud:        { label: '云',       color: '#6366f1' },
    wireless:     { label: '无线 AP',  color: '#14b8a6' },
  };

  // ========== State ==========
  let nodeIdCounter = 1;
  let edgeIdCounter = 1;
  let currentMode = 'select'; // 'select' | 'edge'
  let edgeSource = null;
  let selectedNode = null;
  let selectedEdge = null;
  let contextMenuEl = null;

  // ========== vis-network Setup ==========
  const nodes = new vis.DataSet([]);
  const edges = new vis.DataSet([]);

  const container = document.getElementById('topology');
  const data = { nodes, edges };

  const options = {
    physics: {
      enabled: false,
    },
    interaction: {
      hover: true,
      multiselect: true,
      selectConnectedEdges: false,
      navigationButtons: false,
      keyboard: {
        enabled: true,
        bindToWindow: false,
      },
      zoomView: true,
      dragView: true,
    },
    nodes: {
      font: {
        color: '#e4e4f0',
        size: 13,
        face: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif',
        strokeWidth: 3,
        strokeColor: '#1e1e2e',
        multi: false,
      },
      borderWidth: 0,
      borderWidthSelected: 2,
      color: {
        border: '#4f6ef7',
        highlight: { border: '#4f6ef7', background: 'transparent' },
      },
      shadow: {
        enabled: true,
        color: 'rgba(0,0,0,0.3)',
        size: 8,
        x: 2,
        y: 2,
      },
    },
    edges: {
      color: {
        color: '#4a4a66',
        highlight: '#4f6ef7',
        hover: '#6b85f9',
      },
      width: 2,
      hoverWidth: 3,
      selectionWidth: 3,
      smooth: {
        enabled: true,
        type: 'continuous',
        roundness: 0.2,
      },
      font: {
        color: '#9999b3',
        size: 11,
        strokeWidth: 3,
        strokeColor: '#1e1e2e',
        align: 'top',
      },
    },
    manipulation: {
      enabled: false,
    },
  };

  const network = new vis.Network(container, data, options);

  // ========== Helper Functions ==========
  function generateNodeId() {
    return 'node_' + (nodeIdCounter++);
  }

  function generateEdgeId() {
    return 'edge_' + (edgeIdCounter++);
  }

  function createNode(type, x, y, customLabel) {
    const config = DEVICE_TYPES[type];
    if (!config) return;

    const id = generateNodeId();
    const label = customLabel || config.label;
    const nodeColor = config.color;

    const nodeData = {
      id,
      label,
      x: x || 0,
      y: y || 0,
      deviceType: type,
      deviceColor: nodeColor,
      shape: 'image',
      image: makeNodeImage(type, nodeColor),
      size: 28,
      ip: '',
      description: '',
    };

    nodes.add(nodeData);
    updateStatus();
    return id;
  }

  function createEdge(from, to, label) {
    const id = generateEdgeId();
    edges.add({
      id,
      from,
      to,
      label: label || '',
      bandwidth: '',
      linkType: 'ethernet',
    });
    updateStatus();
    return id;
  }

  function updateStatus() {
    const nodeCount = nodes.length;
    const edgeCount = edges.length;
    document.getElementById('statusInfo').textContent =
      `就绪 | 节点: ${nodeCount} | 连线: ${edgeCount}`;
  }

  function setMode(mode) {
    currentMode = mode;
    const modeEl = document.getElementById('modeInfo');
    const hintEl = document.getElementById('edgeModeHint');
    const edgeBtn = document.getElementById('btnAddEdge');

    if (mode === 'edge') {
      modeEl.textContent = '连线模式';
      modeEl.className = 'mode-badge edge-mode';
      hintEl.style.display = 'flex';
      edgeBtn.classList.add('active');
      edgeSource = null;
      container.style.cursor = 'crosshair';
    } else {
      modeEl.textContent = '选择模式';
      modeEl.className = 'mode-badge';
      hintEl.style.display = 'none';
      edgeBtn.classList.remove('active');
      edgeSource = null;
      container.style.cursor = 'default';
    }
  }

  function removeContextMenu() {
    if (contextMenuEl) {
      contextMenuEl.remove();
      contextMenuEl = null;
    }
  }

  // ========== Properties Panel ==========
  function showNodeProperties(nodeId) {
    const node = nodes.get(nodeId);
    if (!node) return;

    selectedNode = nodeId;
    selectedEdge = null;

    const config = DEVICE_TYPES[node.deviceType] || {};
    const nodeColor = node.deviceColor || config.color || '#4f6ef7';

    const body = document.getElementById('propertiesBody');

    body.innerHTML = `
      <div class="property-group">
        <label>设备类型</label>
        <input type="text" value="${config.label || node.deviceType}" disabled>
      </div>
      <div class="property-group">
        <label>名称</label>
        <input type="text" id="propLabel" value="${node.label || ''}">
      </div>
      <div class="property-group">
        <label>IP 地址</label>
        <input type="text" id="propIP" value="${node.ip || ''}" placeholder="如: 192.168.1.1">
      </div>
      <div class="property-group">
        <label>颜色</label>
        <div class="color-row">
          <input type="color" id="propColor" value="${nodeColor}">
          <input type="text" id="propColorText" value="${nodeColor}">
        </div>
      </div>
      <div class="property-group">
        <label>备注</label>
        <textarea id="propDesc" placeholder="添加设备描述...">${node.description || ''}</textarea>
      </div>
      <button class="prop-btn" id="propSave">保存修改</button>
      <button class="prop-btn danger" id="propDelete" style="margin-top:8px;">删除节点</button>
    `;

    // Sync color inputs
    const colorInput = document.getElementById('propColor');
    const colorText = document.getElementById('propColorText');
    colorInput.addEventListener('input', () => { colorText.value = colorInput.value; });
    colorText.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(colorText.value)) {
        colorInput.value = colorText.value;
      }
    });

    document.getElementById('propSave').addEventListener('click', () => {
      const newLabel = document.getElementById('propLabel').value;
      const newIP = document.getElementById('propIP').value;
      const newColor = document.getElementById('propColor').value;
      const newDesc = document.getElementById('propDesc').value;

      nodes.update({
        id: nodeId,
        label: newLabel,
        ip: newIP,
        description: newDesc,
        deviceColor: newColor,
        image: makeNodeImage(node.deviceType, newColor),
      });
    });

    document.getElementById('propDelete').addEventListener('click', () => {
      deleteSelected([nodeId], []);
    });
  }

  function showEdgeProperties(edgeId) {
    const edge = edges.get(edgeId);
    if (!edge) return;

    selectedEdge = edgeId;
    selectedNode = null;

    const body = document.getElementById('propertiesBody');

    body.innerHTML = `
      <div class="property-group">
        <label>连线标签</label>
        <input type="text" id="propEdgeLabel" value="${edge.label || ''}" placeholder="如: GE0/0">
      </div>
      <div class="property-group">
        <label>带宽</label>
        <input type="text" id="propBandwidth" value="${edge.bandwidth || ''}" placeholder="如: 1Gbps">
      </div>
      <div class="property-group">
        <label>链路类型</label>
        <select id="propLinkType">
          <option value="ethernet" ${edge.linkType === 'ethernet' ? 'selected' : ''}>以太网</option>
          <option value="fiber" ${edge.linkType === 'fiber' ? 'selected' : ''}>光纤</option>
          <option value="wireless" ${edge.linkType === 'wireless' ? 'selected' : ''}>无线</option>
          <option value="vpn" ${edge.linkType === 'vpn' ? 'selected' : ''}>VPN</option>
          <option value="serial" ${edge.linkType === 'serial' ? 'selected' : ''}>串行</option>
        </select>
      </div>
      <div class="property-group">
        <label>连线颜色</label>
        <div class="color-row">
          <input type="color" id="propEdgeColor" value="${typeof edge.color === 'object' ? (edge.color.color || '#4a4a66') : '#4a4a66'}">
          <input type="text" id="propEdgeColorText" value="${typeof edge.color === 'object' ? (edge.color.color || '#4a4a66') : '#4a4a66'}">
        </div>
      </div>
      <div class="property-group">
        <label>线条样式</label>
        <select id="propDashes">
          <option value="false" ${!edge.dashes ? 'selected' : ''}>实线</option>
          <option value="true" ${edge.dashes === true ? 'selected' : ''}>虚线</option>
        </select>
      </div>
      <button class="prop-btn" id="propEdgeSave">保存修改</button>
      <button class="prop-btn danger" id="propEdgeDelete" style="margin-top:8px;">删除连线</button>
    `;

    const colorInput = document.getElementById('propEdgeColor');
    const colorText = document.getElementById('propEdgeColorText');
    colorInput.addEventListener('input', () => { colorText.value = colorInput.value; });
    colorText.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(colorText.value)) {
        colorInput.value = colorText.value;
      }
    });

    document.getElementById('propEdgeSave').addEventListener('click', () => {
      const label = document.getElementById('propEdgeLabel').value;
      const bandwidth = document.getElementById('propBandwidth').value;
      const linkType = document.getElementById('propLinkType').value;
      const edgeColor = document.getElementById('propEdgeColor').value;
      const dashes = document.getElementById('propDashes').value === 'true';

      edges.update({
        id: edgeId,
        label,
        bandwidth,
        linkType,
        dashes,
        color: { color: edgeColor, highlight: '#4f6ef7', hover: '#6b85f9' },
      });
    });

    document.getElementById('propEdgeDelete').addEventListener('click', () => {
      deleteSelected([], [edgeId]);
    });
  }

  function clearProperties() {
    selectedNode = null;
    selectedEdge = null;
    document.getElementById('propertiesBody').innerHTML = `
      <div class="empty-state">
        <i class="fas fa-mouse-pointer"></i>
        <p>选择一个节点或连线<br>查看和编辑属性</p>
      </div>
    `;
  }

  // ========== Delete ==========
  function deleteSelected(nodeIds, edgeIds) {
    if (nodeIds && nodeIds.length > 0) {
      nodes.remove(nodeIds);
    }
    if (edgeIds && edgeIds.length > 0) {
      edges.remove(edgeIds);
    }
    clearProperties();
    updateStatus();
  }

  // ========== Export / Import ==========
  function exportTopology() {
    const allNodes = nodes.get().map(n => ({
      id: n.id,
      label: n.label,
      x: n.x,
      y: n.y,
      deviceType: n.deviceType,
      ip: n.ip || '',
      description: n.description || '',
      color: n.deviceColor || '',
    }));

    const allEdges = edges.get().map(e => ({
      id: e.id,
      from: e.from,
      to: e.to,
      label: e.label || '',
      bandwidth: e.bandwidth || '',
      linkType: e.linkType || 'ethernet',
      dashes: e.dashes || false,
      color: typeof e.color === 'object' ? e.color.color : '',
    }));

    const exportData = {
      version: '1.0',
      created: new Date().toISOString(),
      nodes: allNodes,
      edges: allEdges,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `topology_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importTopology(jsonStr) {
    try {
      const importData = JSON.parse(jsonStr);

      if (!importData.nodes || !importData.edges) {
        alert('无效的拓扑数据格式');
        return;
      }

      nodes.clear();
      edges.clear();
      nodeIdCounter = 1;
      edgeIdCounter = 1;

      importData.nodes.forEach(n => {
        const config = DEVICE_TYPES[n.deviceType] || DEVICE_TYPES.pc;
        const nodeColor = n.color || config.color;
        nodes.add({
          id: n.id,
          label: n.label,
          x: n.x,
          y: n.y,
          deviceType: n.deviceType,
          deviceColor: nodeColor,
          ip: n.ip || '',
          description: n.description || '',
          shape: 'image',
          image: makeNodeImage(n.deviceType, nodeColor),
          size: 28,
        });

        const num = parseInt(n.id.replace('node_', ''));
        if (!isNaN(num) && num >= nodeIdCounter) nodeIdCounter = num + 1;
      });

      importData.edges.forEach(e => {
        const edgeData = {
          id: e.id,
          from: e.from,
          to: e.to,
          label: e.label || '',
          bandwidth: e.bandwidth || '',
          linkType: e.linkType || 'ethernet',
          dashes: e.dashes || false,
        };
        if (e.color) {
          edgeData.color = { color: e.color, highlight: '#4f6ef7', hover: '#6b85f9' };
        }
        edges.add(edgeData);

        const num = parseInt(e.id.replace('edge_', ''));
        if (!isNaN(num) && num >= edgeIdCounter) edgeIdCounter = num + 1;
      });

      network.fit();
      updateStatus();
      clearProperties();
    } catch (err) {
      alert('导入失败: ' + err.message);
    }
  }

  // ========== Screenshot ==========
  function takeScreenshot() {
    const canvas = container.querySelector('canvas');
    if (!canvas) {
      alert('无法获取画布');
      return;
    }
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `topology_screenshot_${Date.now()}.png`;
    a.click();
  }

  // ========== Context Menu ==========
  function showContextMenu(x, y, items) {
    removeContextMenu();
    const menu = document.createElement('div');
    menu.className = 'context-menu';
    menu.style.left = x + 'px';
    menu.style.top = y + 'px';

    items.forEach(item => {
      if (item.divider) {
        const div = document.createElement('div');
        div.className = 'context-menu-divider';
        menu.appendChild(div);
        return;
      }
      const el = document.createElement('div');
      el.className = 'context-menu-item' + (item.danger ? ' danger' : '');
      el.innerHTML = `<i class="fas fa-${item.icon}"></i> ${item.label}`;
      el.addEventListener('click', () => {
        removeContextMenu();
        item.action();
      });
      menu.appendChild(el);
    });

    document.body.appendChild(menu);
    contextMenuEl = menu;

    // Adjust position if off screen
    const rect = menu.getBoundingClientRect();
    if (rect.right > window.innerWidth) menu.style.left = (x - rect.width) + 'px';
    if (rect.bottom > window.innerHeight) menu.style.top = (y - rect.height) + 'px';
  }

  // ========== Network Events ==========
  network.on('click', (params) => {
    removeContextMenu();

    if (currentMode === 'edge') {
      if (params.nodes.length > 0) {
        const clickedNode = params.nodes[0];
        if (!edgeSource) {
          edgeSource = clickedNode;
          network.selectNodes([clickedNode]);
        } else if (edgeSource !== clickedNode) {
          createEdge(edgeSource, clickedNode);
          edgeSource = null;
          network.unselectAll();
        }
      }
      return;
    }

    if (params.nodes.length > 0) {
      showNodeProperties(params.nodes[0]);
    } else if (params.edges.length > 0) {
      showEdgeProperties(params.edges[0]);
    } else {
      clearProperties();
    }
  });

  network.on('doubleClick', (params) => {
    if (params.nodes.length > 0) {
      const nodeId = params.nodes[0];
      const node = nodes.get(nodeId);
      const newLabel = prompt('修改节点名称:', node.label);
      if (newLabel !== null && newLabel.trim()) {
        nodes.update({ id: nodeId, label: newLabel.trim() });
        if (selectedNode === nodeId) showNodeProperties(nodeId);
      }
    }
  });

  network.on('oncontext', (params) => {
    params.event.preventDefault();
    const pointer = params.pointer.DOM;
    const nodeId = network.getNodeAt(pointer);
    const edgeId = network.getEdgeAt(pointer);

    const items = [];

    if (nodeId) {
      const node = nodes.get(nodeId);
      items.push({
        icon: 'edit', label: '编辑属性',
        action: () => { network.selectNodes([nodeId]); showNodeProperties(nodeId); }
      });
      items.push({
        icon: 'link', label: '从此节点连线',
        action: () => { setMode('edge'); edgeSource = nodeId; network.selectNodes([nodeId]); }
      });
      items.push({ divider: true });
      items.push({
        icon: 'copy', label: '复制节点',
        action: () => {
          const pos = network.getPosition(nodeId);
          createNode(node.deviceType, pos.x + 60, pos.y + 60, node.label + ' (副本)');
        }
      });
      items.push({ divider: true });
      items.push({
        icon: 'trash', label: '删除节点', danger: true,
        action: () => deleteSelected([nodeId], [])
      });
    } else if (edgeId) {
      items.push({
        icon: 'edit', label: '编辑连线',
        action: () => { network.selectEdges([edgeId]); showEdgeProperties(edgeId); }
      });
      items.push({ divider: true });
      items.push({
        icon: 'trash', label: '删除连线', danger: true,
        action: () => deleteSelected([], [edgeId])
      });
    } else {
      // Canvas context menu
      const canvasPos = params.pointer.canvas;
      Object.keys(DEVICE_TYPES).slice(0, 6).forEach(type => {
        const config = DEVICE_TYPES[type];
        items.push({
          icon: 'plus', label: `添加 ${config.label}`,
          action: () => createNode(type, canvasPos.x, canvasPos.y)
        });
      });
    }

    if (items.length > 0) {
      showContextMenu(params.event.clientX || params.event.center.x, params.event.clientY || params.event.center.y, items);
    }
  });

  network.on('dragEnd', () => {
    // Update node positions after drag
    const selection = network.getSelectedNodes();
    selection.forEach(nodeId => {
      const pos = network.getPosition(nodeId);
      nodes.update({ id: nodeId, x: pos.x, y: pos.y });
    });
  });

  // ========== Toolbar Events ==========
  // Add node buttons
  document.getElementById('btnAddRouter').addEventListener('click', () => createNode('router'));
  document.getElementById('btnAddSwitch').addEventListener('click', () => createNode('switch'));
  document.getElementById('btnAddServer').addEventListener('click', () => createNode('server'));
  document.getElementById('btnAddPC').addEventListener('click', () => createNode('pc'));
  document.getElementById('btnAddFirewall').addEventListener('click', () => createNode('firewall'));
  document.getElementById('btnAddCloud').addEventListener('click', () => createNode('cloud'));

  // Edge mode toggle
  document.getElementById('btnAddEdge').addEventListener('click', () => {
    setMode(currentMode === 'edge' ? 'select' : 'edge');
  });

  // Delete
  document.getElementById('btnDelete').addEventListener('click', () => {
    const sel = network.getSelection();
    if (sel.nodes.length === 0 && sel.edges.length === 0) {
      alert('请先选择要删除的节点或连线');
      return;
    }
    deleteSelected(sel.nodes, sel.edges);
  });

  // Fit
  document.getElementById('btnFit').addEventListener('click', () => network.fit());

  // Export
  document.getElementById('btnExport').addEventListener('click', exportTopology);

  // Import
  document.getElementById('btnImport').addEventListener('click', () => {
    document.getElementById('importModal').style.display = 'flex';
    document.getElementById('importData').value = '';
    document.getElementById('importData').focus();
  });

  document.getElementById('closeImport').addEventListener('click', () => {
    document.getElementById('importModal').style.display = 'none';
  });

  document.getElementById('cancelImport').addEventListener('click', () => {
    document.getElementById('importModal').style.display = 'none';
  });

  document.getElementById('confirmImport').addEventListener('click', () => {
    const jsonStr = document.getElementById('importData').value.trim();
    if (!jsonStr) {
      alert('请输入 JSON 数据');
      return;
    }
    importTopology(jsonStr);
    document.getElementById('importModal').style.display = 'none';
  });

  // Screenshot
  document.getElementById('btnScreenshot').addEventListener('click', takeScreenshot);

  // Clear
  document.getElementById('btnClear').addEventListener('click', () => {
    if (confirm('确定要清空所有节点和连线吗？')) {
      nodes.clear();
      edges.clear();
      nodeIdCounter = 1;
      edgeIdCounter = 1;
      updateStatus();
      clearProperties();
    }
  });

  // ========== Panel Toggle ==========
  document.getElementById('toggleLeft').addEventListener('click', () => {
    document.getElementById('leftPanel').classList.toggle('collapsed');
  });

  document.getElementById('toggleRight').addEventListener('click', () => {
    document.getElementById('rightPanel').classList.toggle('collapsed');
  });

  // ========== Drag & Drop from Template Panel ==========
  let dragType = null;

  document.querySelectorAll('.template-item[draggable]').forEach(item => {
    item.addEventListener('dragstart', (e) => {
      dragType = item.getAttribute('data-type');
      e.dataTransfer.effectAllowed = 'copy';
    });

    item.addEventListener('dragend', () => {
      dragType = null;
    });
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    if (!dragType) return;

    const rect = container.getBoundingClientRect();
    const domX = e.clientX - rect.left;
    const domY = e.clientY - rect.top;
    const canvasPos = network.DOMtoCanvas({ x: domX, y: domY });

    createNode(dragType, canvasPos.x, canvasPos.y);
    dragType = null;
  });

  // ========== Keyboard Shortcuts ==========
  document.addEventListener('keydown', (e) => {
    // Ignore if typing in input
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

    if (e.key === 'Escape') {
      setMode('select');
      removeContextMenu();
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      const sel = network.getSelection();
      if (sel.nodes.length > 0 || sel.edges.length > 0) {
        deleteSelected(sel.nodes, sel.edges);
      }
      return;
    }

    if (e.key === 'e' || e.key === 'E') {
      setMode(currentMode === 'edge' ? 'select' : 'edge');
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault();
      const allNodeIds = nodes.getIds();
      network.selectNodes(allNodeIds);
      return;
    }
  });

  // Close context menu on click elsewhere
  document.addEventListener('click', (e) => {
    if (contextMenuEl && !contextMenuEl.contains(e.target)) {
      removeContextMenu();
    }
  });

  // Close modal on outside click
  document.getElementById('importModal').addEventListener('click', (e) => {
    if (e.target.id === 'importModal') {
      document.getElementById('importModal').style.display = 'none';
    }
  });

  // ========== Load Demo Data ==========
  function loadDemo() {
    createNode('cloud', 0, -200, 'Internet');
    createNode('firewall', 0, -80, '防火墙');
    createNode('router', 0, 40, '核心路由器');
    createNode('switch', -180, 160, '交换机 A');
    createNode('switch', 180, 160, '交换机 B');
    createNode('server', -280, 300, 'Web 服务器');
    createNode('server', -120, 300, 'DB 服务器');
    createNode('pc', 100, 300, 'PC-01');
    createNode('pc', 200, 300, 'PC-02');
    createNode('printer', 300, 300, '打印机');

    createEdge('node_1', 'node_2', 'WAN');
    createEdge('node_2', 'node_3', 'GE0/0');
    createEdge('node_3', 'node_4', 'GE0/1');
    createEdge('node_3', 'node_5', 'GE0/2');
    createEdge('node_4', 'node_6', 'FE0/1');
    createEdge('node_4', 'node_7', 'FE0/2');
    createEdge('node_5', 'node_8', 'FE0/1');
    createEdge('node_5', 'node_9', 'FE0/2');
    createEdge('node_5', 'node_10', 'FE0/3');

    setTimeout(() => network.fit(), 100);
  }

  loadDemo();

})();
