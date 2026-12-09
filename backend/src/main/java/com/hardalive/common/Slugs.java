package com.hardalive.common;

import java.text.Normalizer;
import java.util.Locale;

public final class Slugs {

    private Slugs() {
    }

    /**
     * Builds a URL friendly slug that keeps Devanagari letters intact
     * (e.g. "हरदा में नया अस्पताल" -> "हरदा-में-नया-अस्पताल").
     */
    public static String slugify(String input) {
        if (input == null) {
            return "article";
        }
        String value = Normalizer.normalize(input.trim(), Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
        value = value.replaceAll("[^\\p{L}\\p{M}\\p{N}]+", "-");
        value = value.replaceAll("^-+|-+$", "");
        if (value.length() > 150) {
            value = value.substring(0, 150).replaceAll("-+$", "");
        }
        return value.isBlank() ? "article" : value;
    }

    public static String unique(String base, java.util.function.Predicate<String> exists) {
        String candidate = base;
        int suffix = 2;
        while (exists.test(candidate)) {
            candidate = base + "-" + suffix;
            suffix++;
            if (suffix > 500) {
                candidate = base + "-" + System.currentTimeMillis();
                break;
            }
        }
        return candidate;
    }
}
