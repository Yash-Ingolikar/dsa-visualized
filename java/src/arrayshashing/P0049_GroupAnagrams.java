package arrayshashing;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * 49. Group Anagrams (Medium)
 * https://leetcode.com/problems/group-anagrams/
 *
 * Given an array of strings strs, group the anagrams together. You can return the answer in any order.
 *
 * Example 1: strs = ["eat","tea","tan","ate","nat","bat"] -> [["bat"],["nat","tan"],["ate","eat","tea"]]
 * Example 2: strs = [""]  -> [[""]]
 * Example 3: strs = ["a"] -> [["a"]]
 *
 * Constraints: 1 <= strs.length <= 10^4, 0 <= strs[i].length <= 100, lowercase English letters.
 *
 * Pattern: HashMap from a CANONICAL KEY to a group. All anagrams share the same key.
 */
public class P0049_GroupAnagrams {

    /** 1. Brute force: compare each unused word with every other via an anagram check. Time O(n^2 * k). */
    public static List<List<String>> bruteForce(String[] strs) {
        boolean[] used = new boolean[strs.length];
        List<List<String>> res = new ArrayList<>();
        for (int i = 0; i < strs.length; i++) {
            if (used[i]) continue;
            List<String> group = new ArrayList<>();
            group.add(strs[i]);
            used[i] = true;
            for (int j = i + 1; j < strs.length; j++) {
                if (!used[j] && isAnagram(strs[i], strs[j])) {
                    group.add(strs[j]);
                    used[j] = true;
                }
            }
            res.add(group);
        }
        return res;
    }

    /** 2. Key = the sorted word. Time O(n * k log k), Space O(n * k). */
    public static List<List<String>> sortedKey(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String s : strs) {
            char[] c = s.toCharArray();
            Arrays.sort(c);
            groups.computeIfAbsent(new String(c), key -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(groups.values());
    }

    /** 3. Optimal: key = the 26 letter counts ("1#0#0#...#"). Time O(n * k), Space O(n * k). */
    public static List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String s : strs) {
            int[] count = new int[26];
            for (char ch : s.toCharArray()) count[ch - 'a']++;
            StringBuilder key = new StringBuilder();
            for (int c : count) key.append(c).append('#');   // '#' separates, so 1,11 != 11,1
            groups.computeIfAbsent(key.toString(), k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(groups.values());
    }

    private static boolean isAnagram(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] c = new int[26];
        for (int i = 0; i < a.length(); i++) { c[a.charAt(i) - 'a']++; c[b.charAt(i) - 'a']--; }
        for (int x : c) if (x != 0) return false;
        return true;
    }

    private static Set<Set<String>> normalize(List<List<String>> groups) {
        Set<Set<String>> out = new HashSet<>();
        for (List<String> g : groups) out.add(new HashSet<>(g));
        return out;
    }

    public static void main(String[] args) {
        String[][] in = {{"eat", "tea", "tan", "ate", "nat", "bat"}, {""}, {"a"}, {"ab", "ba", "abc", "cab", "bca", "x"}};
        for (String[] s : in) {
            Set<Set<String>> want = normalize(bruteForce(s));
            if (!want.equals(normalize(sortedKey(s)))) throw new AssertionError("sortedKey " + Arrays.toString(s));
            if (!want.equals(normalize(groupAnagrams(s)))) throw new AssertionError("optimal " + Arrays.toString(s));
        }
        if (normalize(groupAnagrams(in[0])).size() != 3) throw new AssertionError("expected 3 groups");
        System.out.println("P0049_GroupAnagrams: all tests passed");
    }
}
