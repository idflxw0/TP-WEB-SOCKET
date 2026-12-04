import type { PollState } from "./types";

export function renderPoll(
  { poll, results }: PollState,
  onVote?: (choice: string) => void,
): HTMLElement {
  const title = document.createElement("h3");
  title.textContent = `${poll.room} - ${poll.question}`;

  const state = document.createElement("p");
  state.textContent = poll.open ? "Poll open" : "Poll closed - final results";

  const list = document.createElement("ul");
  for (const { choice, count } of results) {
    const item = document.createElement("li");
    item.textContent = `${choice}: ${count}`;
    if (onVote && poll.open) {
      const button = document.createElement("button");
      button.textContent = "Vote";
      button.addEventListener("click", () => onVote(choice));
      item.append(" ", button);
    }
    list.append(item);
  }

  const article = document.createElement("article");
  article.append(title, state, list);
  return article;
}
