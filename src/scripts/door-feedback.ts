import { actions } from "astro:actions";

type Step = "vote" | "level" | "done";

interface SavedFeedback {
	id: string;
	rated: boolean;
}

function load(key: string): Record<string, SavedFeedback> {
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
		return saved !== null && typeof saved === "object"
			? (saved as Record<string, SavedFeedback>)
			: {};
	} catch {
		return {};
	}
}

function save(key: string, day: string, feedback: SavedFeedback): void {
	try {
		localStorage.setItem(
			key,
			JSON.stringify({ ...load(key), [day]: feedback }),
		);
	} catch {}
}

export function startDoorFeedback(): void {
	const root = document.querySelector<HTMLElement>("[data-feedback]");
	if (!root) return;

	const day = root.dataset.feedback ?? "";
	const key = root.dataset.feedbackKey ?? "";
	const status = root.querySelector<HTMLElement>("[data-feedback-status]");
	const idInput = root.querySelector<HTMLInputElement>('input[name="id"]');

	function show(step: Step, focus: boolean): void {
		for (const element of root?.querySelectorAll<HTMLElement>(
			"[data-feedback-step]",
		) ?? []) {
			element.hidden = element.dataset.feedbackStep !== step;
			if (!element.hidden && focus) {
				(
					element.querySelector<HTMLElement>('[tabindex="-1"]') ?? element
				).focus();
			}
		}
	}

	const saved = load(key)[day];
	if (saved && idInput) {
		idInput.value = saved.id;
		show(saved.rated ? "done" : "level", false);
	}

	root.addEventListener("submit", async (event) => {
		const form = event.target;
		if (!(form instanceof HTMLFormElement)) return;
		event.preventDefault();

		const group = form.querySelector("fieldset");
		const data = new FormData(form, event.submitter);
		if (group) group.disabled = true;
		if (status) status.textContent = "";

		const result =
			form.dataset.feedbackStep === "vote"
				? await actions.feedback.vote(data)
				: await actions.feedback.level(data);

		if (group) group.disabled = false;

		if (result.error) {
			if (status) status.textContent = status.dataset.error ?? "";
			if (event.submitter instanceof HTMLElement) event.submitter.focus();
			return;
		}

		if ("id" in result.data) {
			if (idInput) idInput.value = result.data.id;
			save(key, day, { id: result.data.id, rated: false });
			show("level", true);
		} else {
			save(key, day, { id: idInput?.value ?? "", rated: true });
			show("done", true);
		}
	});
}
