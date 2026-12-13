package slidingwindow;

/**
 * 76. Minimum Window Substring (Hard)
 * https://leetcode.com/problems/minimum-window-substring/
 *
 * Given two strings s and t of lengths m and n, return the minimum window substring of s such that
 * every character in t (including duplicates) is included in the window. If there is no such
 * substring, return the empty string "". The answer is unique.
 *
 * Example 1: s = "ADOBECODEBANC", t = "ABC" -> "BANC"
 * Example 2: s = "a", t = "a"               -> "a"
 * Example 3: s = "a", t = "aa"              -> ""   (need two a's)
 *
 * Constraints: 1 <= m, n <= 10^5, s and t are upper/lower case English letters.
 * Follow up: O(m + n) time.
 *
 * Pattern: variable sliding window, shortest version, with "need" counts and a "missing" counter.
 */
public class P0076_MinimumWindowSubstring {

    /** 1. Brute force: every substring, check whether it covers t. Time O(m^2 * 52), Space O(52). */
    public static String bruteForce(String s, String t) {
        int[] need = count(t);
        String best = "";
        for (int i = 0; i < s.length(); i++) {
            int[] have = new int[128];
            for (int j = i; j < s.length(); j++) {
                have[s.charAt(j)]++;
                if (covers(have, need)) {
                    if (best.isEmpty() || j - i + 1 < best.length()) best = s.substring(i, j + 1);
                    break; // extending j further only makes it longer
                }
            }
        }
        return best;
    }

    /**
     * 2. Optimal: sliding window. Time O(m + n), Space O(128).
     * need[c] = how many more c's the window still needs (can go negative = surplus).
     * missing = total characters of t not yet covered. Window is valid when missing == 0.
     */
    public static String minWindow(String s, String t) {
        int[] need = count(t);
        int missing = t.length();
        int left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (need[c] > 0) missing--;     // this char was actually needed
            need[c]--;
            while (missing == 0) {          // valid: record and shrink
                if (right - left + 1 < bestLen) {
                    bestLen = right - left + 1;
                    bestStart = left;
                }
                char out = s.charAt(left);
                need[out]++;
                if (need[out] > 0) missing++;  // we just dropped a needed char
                left++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }

    private static int[] count(String t) {
        int[] c = new int[128];
        for (char ch : t.toCharArray()) c[ch]++;
        return c;
    }

    private static boolean covers(int[] have, int[] need) {
        for (int i = 0; i < 128; i++) if (have[i] < need[i]) return false;
        return true;
    }

    public static void main(String[] args) {
        String[][] in = {{"ADOBECODEBANC", "ABC"}, {"a", "a"}, {"a", "aa"}, {"ab", "b"}, {"aaflslflsldkalskaaa", "aaa"}};
        String[] want = {"BANC", "a", "", "b", "aaa"};
        for (int i = 0; i < in.length; i++) {
            if (!bruteForce(in[i][0], in[i][1]).equals(want[i])) throw new AssertionError("brute " + i);
            if (!minWindow(in[i][0], in[i][1]).equals(want[i])) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0076_MinimumWindowSubstring: all tests passed");
    }
}
