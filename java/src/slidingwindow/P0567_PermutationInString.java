package slidingwindow;

import java.util.Arrays;

/**
 * 567. Permutation in String (Medium)
 * https://leetcode.com/problems/permutation-in-string/
 *
 * Given two strings s1 and s2, return true if s2 contains a permutation of s1, or false otherwise.
 * In other words, return true if one of s1's permutations is a substring of s2.
 *
 * Example 1: s1 = "ab", s2 = "eidbaooo" -> true   ("ba")
 * Example 2: s1 = "ab", s2 = "eidboaoo" -> false
 *
 * Constraints: 1 <= s1.length, s2.length <= 10^4, lowercase English letters.
 *
 * Pattern: FIXED-size sliding window (size = s1.length) + frequency arrays.
 */
public class P0567_PermutationInString {

    /** 1. Brute force: sort every window of length m and compare with sorted s1. Time O(n * m log m). */
    public static boolean bruteForce(String s1, String s2) {
        char[] target = s1.toCharArray();
        Arrays.sort(target);
        for (int i = 0; i + s1.length() <= s2.length(); i++) {
            char[] window = s2.substring(i, i + s1.length()).toCharArray();
            Arrays.sort(window);
            if (Arrays.equals(window, target)) return true;
        }
        return false;
    }

    /** 2. Sliding window with count arrays compared each step. Time O(26 * n), Space O(26). */
    public static boolean checkInclusion(String s1, String s2) {
        int m = s1.length();
        if (m > s2.length()) return false;
        int[] need = new int[26], window = new int[26];
        for (int i = 0; i < m; i++) {
            need[s1.charAt(i) - 'a']++;
            window[s2.charAt(i) - 'a']++;
        }
        if (Arrays.equals(need, window)) return true;
        for (int right = m; right < s2.length(); right++) {
            window[s2.charAt(right) - 'a']++;          // char entering on the right
            window[s2.charAt(right - m) - 'a']--;      // char leaving on the left
            if (Arrays.equals(need, window)) return true;
        }
        return false;
    }

    /** 3. Optimal: keep a count of how many of the 26 letters currently match. O(n), Space O(26). */
    public static boolean matchesCounter(String s1, String s2) {
        int m = s1.length();
        if (m > s2.length()) return false;
        int[] need = new int[26], window = new int[26];
        for (int i = 0; i < m; i++) { need[s1.charAt(i) - 'a']++; window[s2.charAt(i) - 'a']++; }
        int matches = 0;
        for (int c = 0; c < 26; c++) if (need[c] == window[c]) matches++;
        for (int right = m; right < s2.length(); right++) {
            if (matches == 26) return true;
            int in = s2.charAt(right) - 'a';
            window[in]++;
            if (window[in] == need[in]) matches++; else if (window[in] == need[in] + 1) matches--;
            int out = s2.charAt(right - m) - 'a';
            window[out]--;
            if (window[out] == need[out]) matches++; else if (window[out] == need[out] - 1) matches--;
        }
        return matches == 26;
    }

    public static void main(String[] args) {
        String[][] in = {{"ab", "eidbaooo"}, {"ab", "eidboaoo"}, {"adc", "dcda"}, {"hello", "ooolleoooleh"}, {"abc", "ab"}, {"a", "a"}};
        boolean[] want = {true, false, true, false, false, true};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i][0], in[i][1]) != want[i]) throw new AssertionError("brute " + i);
            if (checkInclusion(in[i][0], in[i][1]) != want[i]) throw new AssertionError("window " + i);
            if (matchesCounter(in[i][0], in[i][1]) != want[i]) throw new AssertionError("matches " + i);
        }
        System.out.println("P0567_PermutationInString: all tests passed");
    }
}
