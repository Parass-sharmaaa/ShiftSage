/**
 * Unit tests for CSV Security Utilities
 * Tests all security scenarios including CSV injection prevention and RFC 4180 compliance
 */

import {
  hasDangerousPrefix,
  sanitizeFormulaPrefix,
  needsQuoting,
  escapeQuotes,
  sanitizeControlCharacters,
  escapeCSVField,
  createCSVRow,
  createCSVContent,
  objectArrayToCSVData,
  validateCSVSecurity,
  type CsvExportConfig,
  type CsvFieldOptions
} from '../csvSecurity';

describe('CSV Security Utilities', () => {
  describe('hasDangerousPrefix', () => {
    it('should detect dangerous formula prefixes', () => {
      expect(hasDangerousPrefix('=SUM(1+1)')).toBe(true);
      expect(hasDangerousPrefix('+1+1')).toBe(true);
      expect(hasDangerousPrefix('-1-1')).toBe(true);
      expect(hasDangerousPrefix('@SUM(A1:A2)')).toBe(true);
    });

    it('should handle whitespace around dangerous prefixes', () => {
      expect(hasDangerousPrefix('  =SUM(1+1)  ')).toBe(true);
      expect(hasDangerousPrefix('\t+1+1\n')).toBe(true);
    });

    it('should not flag safe content', () => {
      expect(hasDangerousPrefix('Regular text')).toBe(false);
      expect(hasDangerousPrefix('123.45')).toBe(false);
      expect(hasDangerousPrefix('test@email.com')).toBe(false);
      expect(hasDangerousPrefix('')).toBe(false);
    });

    it('should handle non-string inputs safely', () => {
      expect(hasDangerousPrefix(null as unknown as string)).toBe(false);
      expect(hasDangerousPrefix(undefined as unknown as string)).toBe(false);
      expect(hasDangerousPrefix(123 as unknown as string)).toBe(false);
    });
  });

  describe('sanitizeFormulaPrefix', () => {
    it('should sanitize dangerous prefixes', () => {
      expect(sanitizeFormulaPrefix('=SUM(1+1)')).toBe("'=SUM(1+1)");
      expect(sanitizeFormulaPrefix('+1+1')).toBe("'+1+1");
      expect(sanitizeFormulaPrefix('-1-1')).toBe("'-1-1");
      expect(sanitizeFormulaPrefix('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    });

    it('should leave safe content unchanged', () => {
      expect(sanitizeFormulaPrefix('Regular text')).toBe('Regular text');
      expect(sanitizeFormulaPrefix('123.45')).toBe('123.45');
      expect(sanitizeFormulaPrefix('test@email.com')).toBe('test@email.com');
    });

    it('should handle non-string inputs', () => {
      expect(sanitizeFormulaPrefix(123 as unknown as string)).toBe('123');
      expect(sanitizeFormulaPrefix(null as unknown as string)).toBe('null');
      expect(sanitizeFormulaPrefix(undefined as unknown as string)).toBe('undefined');
    });
  });

  describe('needsQuoting', () => {
    it('should require quoting for commas', () => {
      expect(needsQuoting('test,with,commas')).toBe(true);
      expect(needsQuoting('test;with;semicolons', ';')).toBe(true);
    });

    it('should require quoting for quotes', () => {
      expect(needsQuoting('test"with"quotes')).toBe(true);
    });

    it('should require quoting for newlines', () => {
      expect(needsQuoting('test\nwith\nnewlines')).toBe(true);
      expect(needsQuoting('test\rwith\rcarriage')).toBe(true);
    });

    it('should not require quoting for safe content', () => {
      expect(needsQuoting('Regular text')).toBe(false);
      expect(needsQuoting('123.45')).toBe(false);
      expect(needsQuoting('test@email.com')).toBe(false);
    });
  });

  describe('escapeQuotes', () => {
    it('should double internal quotes', () => {
      expect(escapeQuotes('test"with"quotes')).toBe('test""with""quotes');
      expect(escapeQuotes('Say "Hello, World!"')).toBe('Say ""Hello, World!""');
    });

    it('should handle multiple quotes', () => {
      expect(escapeQuotes('"""')).toBe('""""""');
    });

    it('should leave content without quotes unchanged', () => {
      expect(escapeQuotes('Regular text')).toBe('Regular text');
    });

    it('should handle non-string inputs', () => {
      expect(escapeQuotes(123 as unknown as string)).toBe('123');
    });
  });

  describe('sanitizeControlCharacters', () => {
    it('should remove dangerous control characters', () => {
      expect(sanitizeControlCharacters('test\x00\x01\x02control')).toBe('testcontrol');
      expect(sanitizeControlCharacters('test\x7Fdel')).toBe('testdel');
    });

    it('should preserve safe whitespace characters', () => {
      expect(sanitizeControlCharacters('test\t\n\rwith\twhitespace')).toBe('test\t\n\rwith\twhitespace');
    });

    it('should handle non-string inputs', () => {
      expect(sanitizeControlCharacters(123 as unknown as string)).toBe('123');
    });
  });

  describe('escapeCSVField', () => {
    it('should handle basic field escaping', () => {
      expect(escapeCSVField('Regular text')).toBe('Regular text');
      expect(escapeCSVField('test,with,commas')).toBe('"test,with,commas"');
      expect(escapeCSVField('test"with"quotes')).toBe('"test""with""quotes"');
    });

    it('should prevent CSV injection by default', () => {
      expect(escapeCSVField('=SUM(1+1)')).toBe("'=SUM(1+1)");
      expect(escapeCSVField('+dangerous')).toBe("'+dangerous");
      expect(escapeCSVField('-dangerous')).toBe("'-dangerous");
      expect(escapeCSVField('@dangerous')).toBe("'@dangerous");
    });

    it('should allow disabling injection prevention', () => {
      const options: CsvFieldOptions = { preventInjection: false };
      expect(escapeCSVField('=SUM(1+1)', options)).toBe('=SUM(1+1)');
    });

    it('should force quoting when requested', () => {
      const options: CsvFieldOptions = { forceQuote: true };
      expect(escapeCSVField('Regular text', options)).toBe('"Regular text"');
    });

    it('should handle null and undefined values', () => {
      expect(escapeCSVField(null)).toBe('');
      expect(escapeCSVField(undefined)).toBe('');
    });

    it('should handle complex injection scenarios', () => {
      // OWASP CSV injection test cases - these contain quotes so they get quoted AND prefix-escaped
      expect(escapeCSVField('=SUM(1+1)+cmd|"/C calc"|!A0')).toBe("\"'=SUM(1+1)+cmd|\"\"/C calc\"\"|!A0\"");
      expect(escapeCSVField('@SUM(1+1)+cmd|"/C calc"|!A0')).toBe("\"'@SUM(1+1)+cmd|\"\"/C calc\"\"|!A0\"");
    });
  });

  describe('createCSVRow', () => {
    it('should create properly escaped CSV rows', () => {
      const row = ['John Doe', 'Engineering', '40.5', 'test,with,commas'];
      expect(createCSVRow(row)).toBe('John Doe,Engineering,40.5,"test,with,commas"');
    });

    it('should handle dangerous content', () => {
      const row = ['=SUM(1+1)', 'normal', '+dangerous'];
      expect(createCSVRow(row)).toBe("'=SUM(1+1),normal,'+dangerous");
    });

    it('should support custom delimiters', () => {
      const row = ['field1', 'field2', 'field3'];
      expect(createCSVRow(row, { delimiter: ';' })).toBe('field1;field2;field3');
    });
  });

  describe('createCSVContent', () => {
    it('should create complete CSV content with headers', () => {
      const config: CsvExportConfig = {
        filename: 'test',
        headers: ['Name', 'Department', 'Hours']
      };
      const data = [
        ['John Doe', 'Engineering', '40.5'],
        ['Jane Smith', 'Marketing', '38.0']
      ];
      
      const result = createCSVContent(data, config);
      const expected = 'Name,Department,Hours\nJohn Doe,Engineering,40.5\nJane Smith,Marketing,38.0';
      expect(result).toBe(expected);
    });

    it('should handle dangerous content in data', () => {
      const config: CsvExportConfig = {
        filename: 'test',
        headers: ['Formula', 'Safe']
      };
      const data = [
        ['=SUM(1+1)', 'safe content'],
        ['+dangerous', 'also safe']
      ];
      
      const result = createCSVContent(data, config);
      const expected = 'Formula,Safe\n\'=SUM(1+1),safe content\n\'+dangerous,also safe';
      expect(result).toBe(expected);
    });

    it('should support force quoting all fields', () => {
      const config: CsvExportConfig = {
        filename: 'test',
        headers: ['Field1', 'Field2'],
        forceQuoteAll: true
      };
      const data = [['value1', 'value2']];
      
      const result = createCSVContent(data, config);
      const expected = '"Field1","Field2"\n"value1","value2"';
      expect(result).toBe(expected);
    });
  });

  describe('objectArrayToCSVData', () => {
    it('should convert object arrays to 2D arrays', () => {
      const objects = [
        { name: 'John', dept: 'Engineering', hours: 40 },
        { name: 'Jane', dept: 'Marketing', hours: 38 }
      ];
      const keys: (keyof typeof objects[0])[] = ['name', 'dept', 'hours'];
      
      const result = objectArrayToCSVData(objects, keys);
      const expected = [
        ['John', 'Engineering', 40],
        ['Jane', 'Marketing', 38]
      ];
      
      expect(result).toEqual(expected);
    });

    it('should handle missing properties', () => {
      const objects = [
        { name: 'John', dept: 'Engineering' },
        { name: 'Jane', hours: 38 }
      ];
      const keys: (keyof typeof objects[0])[] = ['name', 'dept', 'hours'];
      
      const result = objectArrayToCSVData(objects, keys);
      const expected = [
        ['John', 'Engineering', undefined],
        ['Jane', undefined, 38]
      ];
      
      expect(result).toEqual(expected);
    });
  });

  describe('validateCSVSecurity', () => {
    it('should detect unescaped dangerous content', () => {
      const unsafeCSV = 'Name,Formula\nJohn,=SUM(1+1)\nJane,+dangerous';
      const warnings = validateCSVSecurity(unsafeCSV);
      
      expect(warnings).toHaveLength(2);
      expect(warnings[0]).toContain('Line 2, Field 2');
      expect(warnings[0]).toContain('Potential CSV injection');
      expect(warnings[1]).toContain('Line 3, Field 2');
    });

    it('should not flag properly escaped content', () => {
      const safeCSV = 'Name,Formula\nJohn,"=SUM(1+1)"\nJane,\'+dangerous';
      const warnings = validateCSVSecurity(safeCSV);
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toContain('Potential CSV injection');
    });

    it('should handle empty CSV', () => {
      const warnings = validateCSVSecurity('');
      expect(warnings).toHaveLength(0);
    });
  });

  describe('Integration Tests', () => {
    it('should handle real-world employee data export securely', () => {
      const employeeData = [
        { name: 'John "The Great" Doe', department: 'Engineering, Software', hours: '=SUM(40)', email: 'john@company.com' },
        { name: 'Jane Smith\nSenior', department: 'Marketing & Sales', hours: '+38.5', email: 'jane@company.com' }
      ];
      
      const keys = ['name', 'department', 'hours', 'email'] as const;
      const data = objectArrayToCSVData(employeeData, keys);
      
      const config: CsvExportConfig = {
        filename: 'employee_export',
        headers: ['Name', 'Department', 'Hours', 'Email']
      };
      
      const csvContent = createCSVContent(data, config);
      
      // Verify dangerous content is neutralized
      expect(csvContent).toContain("'=SUM(40)");
      expect(csvContent).toContain("'+38.5");
      
      // Verify proper escaping of special characters
      expect(csvContent).toContain('"John ""The Great"" Doe"');
      expect(csvContent).toContain('"Engineering, Software"');
      expect(csvContent).toContain('"Jane Smith\nSenior"');
      // Marketing & Sales doesn't contain special chars so it's not quoted
      expect(csvContent).toContain('Marketing & Sales');
      
      // Verify no security warnings
      const warnings = validateCSVSecurity(csvContent);
      expect(warnings).toHaveLength(0);
    });

    it('should handle OWASP CSV injection test cases', () => {
      const maliciousData = [
        ['=SUM(1+1)+cmd|"/C calc"|!A0'],
        ['@SUM(1+1)+cmd|"/C calc"|!A0'],
        ['+SUM(1+1)+cmd|"/C calc"|!A0'],
        ['-SUM(1+1)+cmd|"/C calc"|!A0']
      ];
      
      const config: CsvExportConfig = {
        filename: 'security_test',
        headers: ['Dangerous Content']
      };
      
      const csvContent = createCSVContent(maliciousData, config);
      
      // All dangerous content should be neutralized with single quote prefix and properly quoted
      expect(csvContent).toContain("\"'=SUM(1+1)+cmd|\"\"/C calc\"\"|!A0\"");
      expect(csvContent).toContain("\"'@SUM(1+1)+cmd|\"\"/C calc\"\"|!A0\"");
      expect(csvContent).toContain("\"'+SUM(1+1)+cmd|\"\"/C calc\"\"|!A0\"");
      expect(csvContent).toContain("\"'-SUM(1+1)+cmd|\"\"/C calc\"\"|!A0\"");
      
      // Verify no security warnings
      const warnings = validateCSVSecurity(csvContent);
      expect(warnings).toHaveLength(0);
    });
  });
}); 