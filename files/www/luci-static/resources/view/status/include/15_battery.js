'use strict';
'require baseclass';
'require fs';

return baseclass.extend({
	title: _('Battery'),

	load: function() {
		return Promise.all([
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'percent' ]), {}),
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'charge' ]), {}),
			L.resolveDefault(fs.read('/sys/kernel/debug/ieee80211/phy0/mt76/temperature'), '')
		]);
	},

	render: function(data) {
		var percent = parseInt((data[0].stdout || '').trim());
		var charge = (data[1].stdout || '').trim();
		var table = E('table', { 'class': 'table' });

		if (!isNaN(percent)) {
			var pc = Math.max(0, Math.min(100, percent));
			table.appendChild(E('tr', { 'class': 'tr' }, [
				E('td', { 'class': 'td left', 'width': '33%' }, [ _('Charge level') ]),
				E('td', { 'class': 'td left' }, [
					E('div', { 'class': 'cbi-progressbar', 'title': '%d%%'.format(pc) },
						E('div', { 'style': 'width:%.2f%%'.format(pc) }))
				])
			]));
		}

		var temp = parseInt((data[2] || '').trim());
		table.appendChild(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left', 'width': '33%' }, [ _('Temperature') ]),
			E('td', { 'class': 'td left' }, [ (!isNaN(temp) && temp !== 0) ? '%d °C'.format(temp) : '—' ])
		]));

		table.appendChild(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left', 'width': '33%' }, [ _('Power state') ]),
			E('td', { 'class': 'td left' }, [ charge !== '' ? charge : '?' ])
		]));

		return table;
	}
});
