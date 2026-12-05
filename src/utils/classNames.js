// joins CSS classes and skips empty values (undefined, null, false, ""), so "undefined" or "false" never ends up in class
export function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}
