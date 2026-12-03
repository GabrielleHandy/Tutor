const REQUIRED_SECTIONS = ["# Case:", "## Clues", "## Proven", "## Open questions"];

export function isValidCaseUpdate(content: string): boolean {
    if (!content.trim()) return false;

    return REQUIRED_SECTIONS.every((section) => {
        if (!content.includes(section)) {
            return false;
        }else{
            return true;
        }
    });
}
