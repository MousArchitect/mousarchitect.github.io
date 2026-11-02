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

	function captureVisibleRects() {
		var rects = {};
		projects.forEach(function (project) {
			if (!project.classList.contains('is-filtered-out') && project.offsetParent !== null) {
				rects[project.id] = project.getBoundingClientRect();
			}
		});
		return rects;
	}

	function animateReorder(beforeRects, currentChange, reducedMotion) {
		if (!beforeRects || reducedMotion) return;

		window.requestAnimationFrame(function () {
			projects.forEach(function (project) {
				var before = beforeRects[project.id];
				if (!before || project.classList.contains('is-filtered-out')) return;
				var after = project.getBoundingClientRect();
				var moveX = before.left - after.left;
				var moveY = before.top - after.top;
				if (!moveX && !moveY) return;
				project.style.transition = 'none';
				project.style.setProperty('--sort-x', moveX + 'px');
				project.style.setProperty('--sort-y', moveY + 'px');
				project.classList.add('is-sorting');
			});

			window.requestAnimationFrame(function () {
				if (currentChange !== changeId) return;
				projects.forEach(function (project) {
					project.style.transition = '';
					project.classList.remove('is-sorting');
				});
				window.setTimeout(function () {
					if (currentChange !== changeId) return;
					projects.forEach(function (project) {
						project.style.removeProperty('--sort-x');
						project.style.removeProperty('--sort-y');
					});
				}, 350);
			});
		});
	}

	function renderProjects(animateOrder) {
		var currentChange = ++changeId;
		var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		var beforeRects = animateOrder && !reducedMotion ? captureVisibleRects() : null;
		var ordered = orderedProjects();

		ordered.forEach(function (project) {
			project.parentNode.appendChild(project);
		});

		projects.forEach(function (project) {
			var categories = project.getAttribute('data-categories').split(' ');
			var visible = selectedFilter === 'all' || categories.indexOf(selectedFilter) !== -1;
			var hasPreviousPosition = beforeRects && beforeRects[project.id];
			var finish = function () {
				if (currentChange !== changeId) return;
				project.classList.remove('is-filtering-in', 'is-filtering-out');
				project.classList.toggle('is-filtered-out', !visible);
			};

			project.setAttribute('aria-hidden', visible ? 'false' : 'true');
			project.style.transition = '';
			project.classList.remove('is-filtering-in', 'is-filtering-out', 'is-sorting');

			if (reducedMotion) {
				finish();
				return;
			}

			if (visible) {
				project.classList.remove('is-filtered-out');
				if (hasPreviousPosition) {
					finish();
				} else {
					project.classList.add('is-filtering-in');
					window.requestAnimationFrame(function () {
						if (currentChange === changeId) project.classList.remove('is-filtering-in');
					});
				}
			} else {
				project.classList.remove('is-filtered-out');
				project.classList.add('is-filtering-out');
				window.setTimeout(finish, 350);
			}
		});

		animateReorder(beforeRects, currentChange, reducedMotion);
	}

	filters.forEach(function (filter) {
		filter.addEventListener('click', function () {
			selectedFilter = filter.getAttribute('data-filter');
			filters.forEach(function (button) {
				var active = button === filter;
				button.classList.toggle('is-active', active);
				button.setAttribute('aria-pressed', active ? 'true' : 'false');
			});
			renderProjects(false);
		});
	});

	if (sortSelect) {
		sortSelect.addEventListener('change', function () {
			selectedSort = sortSelect.value;
			renderProjects(true);
		});
	}
}());
