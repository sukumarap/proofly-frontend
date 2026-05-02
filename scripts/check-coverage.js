#!/usr/bin/env node

/**
 * Coverage threshold checker
 * Validates that Jest coverage meets 80% minimum for all metrics
 */

const fs = require('fs');
const path = require('path');

const COVERAGE_DIR = path.join(__dirname, '../coverage');
const COVERAGE_FILE = path.join(COVERAGE_DIR, 'coverage-summary.json');
const MIN_COVERAGE = 80;

if (!fs.existsSync(COVERAGE_FILE)) {
  console.error('❌ Coverage summary file not found. Run tests with --coverage first.');
  process.exit(1);
}

const coverage = JSON.parse(fs.readFileSync(COVERAGE_FILE, 'utf8'));
const total = coverage.total;

const metrics = {
  lines: total.lines.pct,
  statements: total.statements.pct,
  functions: total.functions.pct,
  branches: total.branches.pct,
};

let allMetricsMet = true;
console.log('\n📊 Coverage Report:\n');

Object.entries(metrics).forEach(([metric, value]) => {
  const status = value >= MIN_COVERAGE ? '✅' : '❌';
  const color = value >= MIN_COVERAGE ? '\x1b[32m' : '\x1b[31m';
  console.log(`${status} ${metric.padEnd(12)}: ${color}${value.toFixed(2)}%\x1b[0m (minimum: ${MIN_COVERAGE}%)`);
  if (value < MIN_COVERAGE) {
    allMetricsMet = false;
  }
});

console.log('');

if (!allMetricsMet) {
  console.error(`\n⚠️  Coverage below ${MIN_COVERAGE}% threshold! Please increase test coverage.\n`);
  process.exit(1);
}

console.log(`\n✅ All coverage metrics meet the ${MIN_COVERAGE}% threshold!\n`);
process.exit(0);
