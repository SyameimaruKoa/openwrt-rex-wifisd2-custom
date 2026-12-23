'use strict';
'require view';
'require fs';
'require ui';

return view.extend({
	load: function() {
		return Promise.all([
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'percent' ]), {}),
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'charge' ]), {}),
			L.resolveDefault(fs.exec('/usr/sbin/rex-temp', []), {}),
			L.resolveDefault(fs.exec('/usr/sbin/rex-survey', []), {})
		]);
	},

	handlePoweroff: function() {
		ui.showModal('電源を切る', [
			E('p', '本体の電源を切ります。よろしいですか？'),
			E('div', { 'class': 'right' }, [
				E('button', { 'class': 'btn', 'click': ui.hideModal }, 'キャンセル'),
				' ',
				E('button', {
					'class': 'btn cbi-button-negative',
					'click': function() { fs.exec('/sbin/poweroff'); }
				}, '電源を切る')
			])
		]);
	},

	handleReboot: function() {
		ui.showModal('再起動', [
			E('p', '再起動します。よろしいですか？'),
			E('div', { 'class': 'right' }, [
				E('button', { 'class': 'btn', 'click': ui.hideModal }, 'キャンセル'),
				' ',
				E('button', {
					'class': 'btn cbi-button-action',
					'click': function() { fs.exec('/sbin/reboot'); }
				}, '再起動')
			])
		]);
	},

	render: function(data) {
		var percent = parseInt((data[0].stdout || '').trim());
		var charge = (data[1].stdout || '').trim();
		var temp = parseInt(((data[2] || {}).stdout || '').trim());
		var pc = isNaN(percent) ? null : Math.max(0, Math.min(100, percent));

		var rows = [];
		rows.push(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left', 'width': '33%' }, 'バッテリー残量'),
			E('td', { 'class': 'td left' }, pc === null ? '?' : [
				E('div', { 'class': 'cbi-progressbar', 'title': '%d%%'.format(pc) },
					E('div', { 'style': 'width:%.2f%%'.format(pc) }))
			])
		]));
		rows.push(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left', 'width': '33%' }, '電源状態値'),
			E('td', { 'class': 'td left' }, charge !== '' ? charge : '?')
		]));
		var survey = ((data[3] || {}).stdout || '').trim().split('\n').filter(function(l) { return l; });
		if (!survey.length)
			rows.push(E('tr', { 'class': 'tr' }, [
				E('td', { 'class': 'td left', 'width': '33%' }, 'チャネル使用率'),
				E('td', { 'class': 'td left' }, '—（無線インターフェースなし）')
			]));
		survey.forEach(function(line) {
			var f = line.split(/\s+/);
			var pct = parseFloat(f[2]);
			rows.push(E('tr', { 'class': 'tr' }, [
				E('td', { 'class': 'td left', 'width': '33%' }, 'チャネル使用率 (%s %s MHz)'.format(f[0], f[1])),
				E('td', { 'class': 'td left' }, isNaN(pct) ? '?' : [
					E('div', { 'class': 'cbi-progressbar', 'title': '%.1f%%'.format(pct) },
						E('div', { 'style': 'width:%.2f%%'.format(Math.min(100, pct)) }))
				])
			]));
		});
		rows.push(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left', 'width': '33%' }, '温度 (MT7610E)'),
			E('td', { 'class': 'td left' }, (!isNaN(temp) && temp !== 0) ? '%d °C'.format(temp) : '—（センサー値なし）')
		]));

		return E('div', {}, [
			E('h2', 'REX-WIFISD2'),
			E('div', { 'class': 'cbi-section' }, [
				E('table', { 'class': 'table' }, rows),
				E('p', { 'class': 'cbi-section-descr' },
					'残量5%以下で自動的に電源を切ります。電源状態値の意味は未検証です。')
			]),
			E('div', { 'class': 'cbi-section' }, [
				E('button', {
					'class': 'btn cbi-button-negative',
					'click': L.bind(this.handlePoweroff, this)
				}, '電源を切る'),
				' ',
				E('button', {
					'class': 'btn cbi-button-action',
					'click': L.bind(this.handleReboot, this)
				}, '再起動')
			])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
