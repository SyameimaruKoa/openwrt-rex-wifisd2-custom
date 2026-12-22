'use strict';
'require view';
'require fs';
'require ui';

return view.extend({
	load: function() {
		return Promise.all([
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'percent' ]), {}),
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'charge' ]), {}),
			L.resolveDefault(fs.read('/sys/kernel/debug/ieee80211/phy0/mt76/temperature'), '')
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
		var temp = parseInt((data[2] || '').trim());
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
