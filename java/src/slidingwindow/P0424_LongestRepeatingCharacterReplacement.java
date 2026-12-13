package slidingwindow;

/**
 * 424. Longest Repeating Character Replacement (Medium)
 * https://leetcode.com/problems/longest-repeating-character-replacement/
 *
 * You are given a string s and an integer k. You can choose any character of the string and change it
 * to any other uppercase English character. You can perform this operation at most k times.
 * Return the length of the longest substring containing the same letter you can get after performing
 * the above operations.
 *
 * Example 1: s = "ABAB",    k = 2 -> 4   (replace both A's, or both B's)
 * Example 2: s = "AABABBA", k = 1 -> 4   ("AABA" -> "AAAA")
 *
 * Constraints: 1 <= s.length <= 10^5, s is uppercase English letters, 0 <= k <= s.length
 *
 * Key fact: a window is fixable iff (window length - count of its most frequent letter) <= k.
 * Pattern: variable sliding window with a frequency array.
 */
public class P0424_LongestRepeatingCharacterReplacement {

    /** 1. Brute force: every substring, count letters, check the rule. Time O(26 * n^2), Space O(26). */
    public static int bruteForce(String s, int k) {
        int best = 0;
        for (int i = 0; i < s.length(); i++) {
            int[] count = new int[26];
            int maxFreq = 0;
            for (int j = i; j < s.length(); j++) {
                maxFreq = Math.max(maxFreq, ++count[s.charAt(j) - 'A']);
                if ((j - i + 1) - maxFreq <= k) best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }

    /**
     * 2. Optimal: sliding window. Time O(n), Space O(26).
     * Grow right. If the window needs more than k replacements, slide left by one.
     * maxFreq is never decreased: the answer only improves when a window has a HIGHER max frequency,
     * so a stale (too high) maxFreq can only keep the window the same size, never give a wrong answer.
     */
    public static int characterReplacement(String s, int k) {
        int[] count = new int[26];
        int left = 0, maxFreq = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            maxFreq = Math.max(maxFreq, ++count[s.charAt(right) - 'A']);
            while ((right - left + 1) - maxFreq > k) {
                count[s.charAt(left) - 'A']--;
                left++;
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    public static void main(String[] args) {
        String[] in = {"ABAB", "AABABBA", "A", "ABCDE", "AAAA", "ABBB"};
        int[] ks = {2, 1, 0, 1, 2, 2};
        int[] want = {4, 4, 1, 2, 4, 4};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i], ks[i]) != want[i]) throw new AssertionError("brute " + in[i]);
            if (characterReplacement(in[i], ks[i]) != want[i]) throw new AssertionError("optimal " + in[i]);
        }
        System.out.println("P0424_LongestRepeatingCharacterReplacement: all tests passed");
    }
}
