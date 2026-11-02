(function () {
	var filters = document.querySelectorAll('.portfolio-filters [data-filter]');
	var sortSelect = document.querySelector('#portfolio-sort-select');
	var projects = Array.prototype.slice.call(document.querySelectorAll('.portfolio-projects [data-categories]'));
	var originalOrder = projects.slice();
	var selectedFilter = 'all';
	var selectedSort = 'featured';
	var changeId = 0;
	if (!filters.length || !projects.length) return;

	function projectTitle(project) {
		var title = project.querySelector('h2');
		return title ? title.textContent.trim().toLowerCase() : '';
	}

	function orderedProjects() {
		var ordered = originalOrder.slice();
		if (selectedSort === 'title-asc') {
			ordered.sort(function (a, b) {
				return projectTitle(a).localeCompare(projectTitle(b));
			});
		} else if (selectedSort === 'title-desc') {
			ordered.sort(function (a, b) {
				return projectTitle(b).localeCompare(projectTitle(a));
			});
		}
		return ordered;
	}

	function renderProjects() {
		var currentChange = ++changeId;
		var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		var ordered = orderedProjects();

		ordered.forEach(function (project) {
			project.parentNode.appendChild(project);
		});

		projects.forEach(function (project) {
			var categories = project.getAttribute('data-categories').split(' ');
			var visible = selectedFilter === 'all' || categories.indexOf(selectedFilter) !== -1;
			var finish = function () {
				if (currentChange !== changeId) return;
				project.classList.remove('is-filtering-in', 'is-filtering-out');
				project.classList.toggle('is-filtered-out', !visible);
			};

			project.setAttribute('aria-hidden', visible ? 'false' : 'true');
			project.classList.remove('is-filtering-in', 'is-filtering-out');

			if (reducedMotion) {
				finish();
				return;
			}

			if (visible) {
				project.classList.remove('is-filtered-out');
				project.classList.add('is-filtering-in');
				window.requestAnimationFrame(function () {
					if (currentChange === changeId) project.classList.remove('is-filtering-in');
				});
			} else {
				project.classList.remove('is-filtered-out');
				project.classList.add('is-filtering-out');
				window.setTimeout(finish, 350);
			}
		});
	}

	filters.forEach(function (filter) {
		filter.addEventListener('click', function () {
			selectedFilter = filter.getAttribute('data-filter');
			filters.forEach(function (button) {
				var active = button === filter;
				button.classList.toggle('is-active', active);
				button.setAttribute('aria-pressed', active ? 'true' : 'false');
			});
			renderProjects();
		});
	});

	if (sortSelect) {
		sortSelect.addEventListener('change', function () {
			selectedSort = sortSelect.value;
			renderProjects();
		});
	}
}());
