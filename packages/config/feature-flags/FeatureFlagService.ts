import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Simple feature flag service supporting tenant‑aware flags.
 * Flags are stored as JSON files under `config/feature-flags/flags`.
 * Each tenant may have its own file `<tenantId>.json`. Global flags are in `default.json`.
 */
@Injectable()
export class FeatureFlagService {
  private readonly flagsDir = path.resolve(__dirname, 'flags');

  private loadFlagsFile(filePath: string): Record<string, any> {
    if (!fs.existsSync(filePath)) return {};
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  /**
   * Get flag value for a given tenant (or global) and key.
   * @param key Flag identifier (e.g., 'aiCache')
   * @param tenantId Optional tenant identifier; if omitted global defaults are used.
   */
  isEnabled(key: string, tenantId?: string): boolean {
    // Load global defaults first
    const defaultFlags = this.loadFlagsFile(path.join(this.flagsDir, 'default.json'));
    if (defaultFlags[key] !== undefined) {
      return !!defaultFlags[key];
    }
    // Tenant‑specific overrides
    if (tenantId) {
      const tenantFlags = this.loadFlagsFile(path.join(this.flagsDir, `${tenantId}.json`));
      if (tenantFlags[key] !== undefined) {
        return !!tenantFlags[key];
      }
    }
    return false; // fallback to disabled
  }

  /**
   * Update (or create) a flag for a tenant or globally.
   */
  setFlag(key: string, value: boolean, tenantId?: string): void {
    const fileName = tenantId ? `${tenantId}.json` : 'default.json';
    const filePath = path.join(this.flagsDir, fileName);
    const flags = this.loadFlagsFile(filePath);
    flags[key] = value;
    fs.mkdirSync(this.flagsDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(flags, null, 2));
  }
}
