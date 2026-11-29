SELECT
	coalesce(level, 'none') AS level,
	count(*) AS votes,
	sum(vote = 'yes') AS yes,
	sum(vote = 'no') AS no,
	round(100.0 * sum(vote = 'yes') / count(*)) AS useful_percent
FROM feedback
GROUP BY level
ORDER BY votes DESC;
