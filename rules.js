/**
 * 规则配置文件
 */

class Rule {
  constructor(name, validator, errorMessage) {
    this.name = name;
    this.validator = validator;
    this.errorMessage = errorMessage;
  }

  validate(value) {
    return {
      isValid: this.validator(value),
      message: this.errorMessage
    };
  }
}

class RuleEngine {
  constructor() {
    this.rules = new Map();
  }

  // 添加规则
  addRule(name, validator, errorMessage) {
    this.rules.set(name, new Rule(name, validator, errorMessage));
  }

  // 获取规则
  getRule(name) {
    return this.rules.get(name);
  }

  // 验证数据
  validate(ruleName, value) {
    const rule = this.getRule(ruleName);
    if (!rule) {
      throw new Error(`规则 "${ruleName}" 不存在`);
    }
    return rule.validate(value);
  }
}

// 导出规则引擎实例
const ruleEngine = new RuleEngine();

// 示例：如何添加规则
/*
ruleEngine.addRule(
  'required',
  (value) => value !== undefined && value !== null && value !== '',
  '该字段不能为空'
);

ruleEngine.addRule(
  'minLength',
  (value, min) => String(value).length >= min,
  '字段长度不能小于 ${min}'
);
*/

module.exports = ruleEngine; 