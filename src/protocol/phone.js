// What the phone shows. One small function decides the state of the lens, and nothing else may.
//
//   GREEN  proven real
//   RED    this number says police, but the police are not calling you
//   UNLIT  not verified
//   AMBER  checking, or cannot check right now
//
// The most important line is the first one: if the hub cannot be reached, the answer is AMBER.
// An outage must never look like a fake, and never like a proof.

/**
 * @param {object} o
 * @param {null|{ proven: boolean, officialLine: boolean }} o.hubAnswer  null when the hub could not be reached
 * @param {"none"|"checking"|"proven"|"failed"} [o.friend]              where a person-to-person Identity Check stands
 * @returns {{ state: "green"|"red"|"unlit"|"amber", message: string }}
 */
export function phoneState({ hubAnswer, friend = "none" }) {
  if (friend === "checking") return { state: "amber", message: "checking" };
  if (hubAnswer === null || hubAnswer === undefined) return { state: "amber", message: "cannot-check" };
  if (friend === "proven") return { state: "green", message: "friend-proven" };
  if (hubAnswer.proven) return { state: "green", message: "official-proven" };
  if (hubAnswer.officialLine) return { state: "red", message: "not-police" };
  if (friend === "failed") return { state: "unlit", message: "friend-not-proven" };
  return { state: "unlit", message: "not-verified" };
}
