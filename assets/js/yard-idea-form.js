(function () {
	var status = document.getElementById('yard-idea-status');
	if (status && /[?&]yard_sent=1/.test(location.search)) {
		status.textContent = 'Thanks! Your yard idea request was received. I will review it and reply by email.';
	}
}());
