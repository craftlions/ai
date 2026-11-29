SELECT
	day,
	count(*) AS votes,
	sum(vote = 'yes') AS yes,
	sum(vote = 'no') AS no,
	round(100.0 * sum(vote = 'yes') / count(*)) AS useful_percent,
	sum(level = 'too-basic') AS too_basic,
	sum(level = 'about-right') AS about_right,
	sum(level = 'too-advanced') AS too_advanced,
	sum(level IS NULL) AS no_level
FROM feedback
GROUP BY day
ORDER BY day;
