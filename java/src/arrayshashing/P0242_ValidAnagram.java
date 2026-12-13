package arrayshashing;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

/**
 * 242. Valid Anagram (Easy)
 * https://leetcode.com/problems/valid-anagram/
 *
 * Given two strings s and t, return true if t is an anagram of s, and false otherwise.
 * An anagram uses exactly the same letters, the same number of times, in any order.
 *
 * Example 1: s = "anagram", t = "nagaram" -> true
 * Example 2: s = "rat",     t = "car"     -> false
 *
 * Constraints: 1 <= s.length, t.length <= 5 * 10^4, lowercase English letters.
 * Follow up: what if the inputs contain Unicode characters? (Use a HashMap instead of int[26].)
 *
 * Pattern: frequency counting.
 */
public class P0242_ValidAnagram {

    /** 1. Sort both and compare. Time O(n log n), Space O(n) for the char arrays. */
    public static boolean sorting(String s, String t) {
        if (s.length() != t.length()) return false;
        char[] a = s.toCharArray(), b = t.toCharArray();
        Arrays.sort(a);
        Arrays.sort(b);
        return Arrays.equals(a, b);
    }

    /** 2. HashMap counts (works for Unicode). Time O(n), Space O(k). */
    public static boolean hashMap(String s, String t) {
        if (s.length() != t.length()) return false;
        Map<Character, Integer> count = new HashMap<>();
        for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
        for (char c : t.toCharArray()) {
            int left = count.getOrDefault(c, 0) - 1;
            if (left < 0) return false;
            count.put(c, left);
        }
        return true;
    }

    /** 3. Optimal for lowercase letters: int[26], +1 for s, -1 for t, all must end at zero. Time O(n), Space O(1). */
    public static boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i) - 'a']++;
            count[t.charAt(i) - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }

    public static void main(String[] args) {
        String[][] in = {{"anagram", "nagaram"}, {"rat", "car"}, {"a", "ab"}, {"aacc", "ccac"}, {"listen", "silent"}};
        boolean[] want = {true, false, false, false, true};
        for (int i = 0; i < in.length; i++) {
            if (sorting(in[i][0], in[i][1]) != want[i] || hashMap(in[i][0], in[i][1]) != want[i] || isAnagram(in[i][0], in[i][1]) != want[i])
                throw new AssertionError("case " + i);
        }
        System.out.println("P0242_ValidAnagram: all tests passed");
    }
}
