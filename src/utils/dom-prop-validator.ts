/**
 * DOM Prop Validator
 * 
 * This utility helps identify and prevent React DOM attribute warnings
 * by validating props before they're passed to DOM elements.
 */

// List of React-specific props that should not be passed directly to DOM elements
const REACT_SPECIFIC_PROPS = [
  'formState',
  'setValue',
  'getValues',
  'trigger',
  'register',
  'unregister',
  'watch',
  'reset',
  'handleSubmit',
  'setError',
  'clearErrors',
  'getFieldState',
  'setFocus',
  'formState',
];

/**
 * Filters out React-specific props that would cause DOM attribute warnings
 * @param props Object containing props to filter
 * @returns A new object with safe DOM props only
 */
export function filterDOMProps<T extends Record<string, unknown>>(props: T): Partial<T> {
  const safeDOMProps = { ...props };
  
  REACT_SPECIFIC_PROPS.forEach(propName => {
    if (propName in safeDOMProps) {
      delete safeDOMProps[propName];
    }
  });
  
  return safeDOMProps;
}

/**
 * Safely extracts field props from a react-hook-form field object
 * to prevent DOM attribute warnings
 */
export function extractSafeFieldProps(field: unknown) {
  if (!field || typeof field !== 'object') return {};
  const f = field as Record<string, unknown>;
  return {
    value: f.value || '',
    onChange: f.onChange,
    onBlur: f.onBlur,
    name: f.name,
    ref: f.ref,
  };
}

/**
 * Checks if an object contains any React-specific props that would cause DOM warnings
 * @param props Object to check
 * @returns Array of problematic prop names, empty if none found
 */
export function checkForReactSpecificProps(props: Record<string, unknown>): string[] {
  return REACT_SPECIFIC_PROPS.filter(prop => prop in props);
}
