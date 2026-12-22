'use strict';
'require baseclass';
'require fs';

return baseclass.extend({
	title: _('Battery'),

	load: function() {
		return Promise.all([
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'percent' ]), {}),
			L.resolveDefault(fs.exec('/usr/sbin/rex-battery', [ 'charge' ]), {})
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

		table.appendChild(E('tr', { 'class': 'tr' }, [
			E('td', { 'class': 'td left', 'width': '33%' }, [ _('Power state') ]),
			E('td', { 'class': 'td left' }, [ charge !== '' ? charge : '?' ])
		]));

		return table;
	}
});
