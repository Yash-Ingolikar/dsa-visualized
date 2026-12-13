package slidingwindow;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * 3. Longest Substring Without Repeating Characters (Medium)
 * https://leetcode.com/problems/longest-substring-without-repeating-characters/
 *
 * Given a string s, find the length of the longest substring without duplicate characters.
 *
 * Example 1: s = "abcabcbb" -> 3   ("abc")
 * Example 2: s = "bbbbb"    -> 1   ("b")
 * Example 3: s = "pwwkew"   -> 3   ("wke"; "pwke" is a subsequence, not a substring)
 *
 * Constraints: 0 <= s.length <= 5 * 10^4, s consists of English letters, digits, symbols and spaces.
 *
 * Pattern: variable-size sliding window. Grow right; when the window breaks the rule, shrink left.
 */
public class P0003_LongestSubstringWithoutRepeatingCharacters {

    /** 1. Brute force: from every start, extend until a repeat. Time O(n^2) (with a set), Space O(min(n, alphabet)). */
    public static int bruteForce(String s) {
        int best = 0;
        for (int i = 0; i < s.length(); i++) {
            Set<Character> seen = new HashSet<>();
            for (int j = i; j < s.length() && seen.add(s.charAt(j)); j++) {
                best = Math.max(best, j - i + 1);
            }
        }
        return best;
    }

    /** 2. Sliding window with a set: shrink from the left one step at a time. Time O(n) (each char added and removed once). */
    public static int windowSet(String s) {
        Set<Character> window = new HashSet<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            while (window.contains(c)) {
                window.remove(s.charAt(left));
                left++;
            }
            window.add(c);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    /**
     * 3. Optimal: sliding window with last-seen index. Time O(n), Space O(min(n, alphabet)).
     * On a repeat, jump left directly past the previous occurrence instead of stepping.
     */
    public static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last.containsKey(c) && last.get(c) >= left) {
                left = last.get(c) + 1;
            }
            last.put(c, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    public static void main(String[] args) {
        String[] in = {"abcabcbb", "bbbbb", "pwwkew", "", " ", "abba", "dvdf", "tmmzuxt"};
        int[] want = {3, 1, 3, 0, 1, 2, 3, 5};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + in[i]);
            if (windowSet(in[i]) != want[i]) throw new AssertionError("set " + in[i]);
            if (lengthOfLongestSubstring(in[i]) != want[i]) throw new AssertionError("optimal " + in[i]);
        }
        System.out.println("P0003_LongestSubstringWithoutRepeatingCharacters: all tests passed");
    }
}
